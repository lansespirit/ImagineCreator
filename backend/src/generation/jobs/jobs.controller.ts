import { Body, Controller, Get, Headers, Param, Post, Res, Req, Query } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { CreateGenerationDto } from './dto/create-generation.dto';
import { CreateEditDto, CreateVariationDto } from './dto/edit-variation.dto';
import type { ModelStrategy } from '../../providers/types';
import type { Request, Response } from 'express';
import { JobsSseService } from './events/jobs.sse';

// Do not hardcode global prefix; it's set via app.setGlobalPrefix
@Controller()
export class JobsController {
  constructor(private readonly jobs: JobsService, private readonly sse: JobsSseService) {}

  @Post('images/generations')
  async create(
    @Body() dto: CreateGenerationDto,
    @Headers('idempotency-key') idem?: string,
    @Headers('x-budget-usd-cents') budget?: string,
    @Query('model_strategy') qsStrategy?: string,
  ) {
    const strategy: ModelStrategy = qsStrategy ? parseStrategy(qsStrategy) : (dto.model_strategy || 'auto');
    const { jobId } = await this.jobs.createJob({
      userId: undefined, // TODO: 从鉴权上下文提取用户ID
      strategy,
      idempotencyKey: idem,
      budgetUsdCents: budget ? Number(budget) : undefined,
      params: {
        prompt: dto.prompt,
        negativePrompt: dto.negative_prompt,
        width: dto.width,
        height: dto.height,
        quality: dto.quality,
        count: dto.count,
        seed: dto.seed,
        cfgScale: dto.cfg_scale,
        steps: dto.steps,
        style: dto.style,
        refs: dto.refs,
        safety: dto.safety,
      } as any,
    });
    return { job_id: jobId };
  }

  @Get('jobs/:id')
  get(@Param('id') id: string) {
    const state = this.jobs.getJob(id);
    if (!state) return { job_id: id, status: 'unknown' };
    return state;
  }

  @Get('jobs/queue/metrics')
  async queueMetrics() {
    return this.jobs.queueMetrics();
  }

  @Post('jobs/:id/cancel')
  cancel(@Param('id') id: string) {
    const state = this.jobs.cancelJob(id);
    return { job_id: id, status: state?.status ?? 'cancelled' };
  }

  @Get('jobs/:id/stream')
  stream(@Param('id') id: string, @Res() res: Response, @Req() req: Request) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    // Send initial snapshot if present
    const snapshot = this.jobs.getJob(id);
    if (snapshot) {
      res.write(`event: job_snapshot\n`);
      res.write(`data: ${JSON.stringify(snapshot)}\n\n`);
    }

    // Heartbeat
    const interval = setInterval(() => {
      res.write(`event: heartbeat\n`);
      res.write(`data: {}\n\n`);
    }, 15000);

    // Subscribe to job events
    const unsubscribe = this.sse.subscribe(id, (e) => {
      res.write(`event: ${e.event}\n`);
      res.write(`data: ${JSON.stringify(e.data)}\n\n`);
    });

    // Cleanup on client disconnect
    const cleanup = () => {
      clearInterval(interval);
      unsubscribe();
      res.end();
    };
    req.on('close', cleanup);
  }

  @Get('users/:userId/jobs/stream')
  streamUser(@Param('userId') userId: string, @Res() res: Response, @Req() req: Request) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    const interval = setInterval(() => {
      res.write(`event: heartbeat\n`);
      res.write(`data: {}\n\n`);
    }, 15000);

    const unsubscribe = this.sse.subscribeUser(userId, (e) => {
      res.write(`event: ${e.event}\n`);
      res.write(`data: ${JSON.stringify(e.data)}\n\n`);
    });

    const cleanup = () => {
      clearInterval(interval);
      unsubscribe();
      res.end();
    };
    req.on('close', cleanup);
  }

  @Post('images/edits')
  async createEdit(
    @Body() dto: CreateEditDto,
    @Headers('idempotency-key') idem?: string,
    @Headers('x-budget-usd-cents') budget?: string,
    @Query('model_strategy') qsStrategy?: string,
  ) {
    const strategy: ModelStrategy = parseStrategy(qsStrategy);
    const { jobId } = await this.jobs.createEditJob({
      userId: undefined,
      strategy,
      idempotencyKey: idem,
      budgetUsdCents: budget ? Number(budget) : undefined,
      params: {
        prompt: dto.prompt,
        negativePrompt: dto.negative_prompt,
        width: dto.width,
        height: dto.height,
        quality: dto.quality,
        count: dto.count,
        seed: dto.seed,
        cfgScale: dto.cfg_scale,
        steps: dto.steps,
        style: dto.style,
        safety: dto.safety,
      } as any,
      image: dto.image,
    });
    return { job_id: jobId };
  }

  @Post('images/variations')
  async createVariation(
    @Body() dto: CreateVariationDto,
    @Headers('idempotency-key') idem?: string,
    @Headers('x-budget-usd-cents') budget?: string,
    @Query('model_strategy') qsStrategy?: string,
  ) {
    const strategy: ModelStrategy = parseStrategy(qsStrategy);
    const { jobId } = await this.jobs.createVariationJob({
      userId: undefined,
      strategy,
      idempotencyKey: idem,
      budgetUsdCents: budget ? Number(budget) : undefined,
      params: {
        prompt: dto.prompt,
        negativePrompt: dto.negative_prompt,
        width: dto.width,
        height: dto.height,
        quality: dto.quality,
        count: dto.count,
        seed: dto.seed,
        cfgScale: dto.cfg_scale,
        steps: dto.steps,
        style: dto.style,
        safety: dto.safety,
      } as any,
      image: dto.image,
    });
    return { job_id: jobId };
  }
}

const STRATEGIES = new Set(['auto', 'openai', 'google', 'flux']);
function parseStrategy(v?: string): ModelStrategy {
  if (!v) return 'auto';
  const s = String(v).toLowerCase();
  return (STRATEGIES.has(s) ? (s as ModelStrategy) : 'auto');
}
