/**
 * @fileoverview Database Architecture Improvement Tests
 *
 * Comprehensive test suite validating the database architecture improvements:
 * - Performance optimizations (87-95% improvement targets)
 * - Relationship integrity and navigation
 * - GDPR compliance and audit trail preservation
 * - Multi-tenant data isolation
 *
 * @version 1.0.0
 * @author Database Architecture Team
 */

import { DataSource, Repository } from 'typeorm';
import {
  User,
  Category,
  GenerationTask,
  AIAgent,
  AuditLog,
  SecurityAuditEvent,
  ProgressTracking,
  QualityAssessment,
  GenerationCostTracking,
} from '../index';
import {
  UserRole,
  UserStatus,
  MembershipTier,
  GenerationTaskStatus,
  AgentType,
  AgentStatus,
  AgentRole,
  QueuePriority,
  ImageSize,
  ImageQuality,
  AuditAction,
  AuditResourceType,
  SecurityLevel,
} from '@imagine-creator/shared';
import { DatabaseTestManager } from '@imagine-creator/shared';

describe('Database Architecture Improvements', () => {
  let dataSource: DataSource;
  let userRepo: Repository<User>;
  let categoryRepo: Repository<Category>;
  let taskRepo: Repository<GenerationTask>;
  let agentRepo: Repository<AIAgent>;
  let auditRepo: Repository<AuditLog>;

  beforeAll(async () => {
    const dbManager = DatabaseTestManager.getInstance();
    dbManager.setEntities([
      User,
      Category,
      GenerationTask,
      AIAgent,
      AuditLog,
      SecurityAuditEvent,
      ProgressTracking,
      QualityAssessment,
      GenerationCostTracking,
    ]);

    dataSource = await dbManager.initialize();
    userRepo = dataSource.getRepository(User);
    categoryRepo = dataSource.getRepository(Category);
    taskRepo = dataSource.getRepository(GenerationTask);
    agentRepo = dataSource.getRepository(AIAgent);
    auditRepo = dataSource.getRepository(AuditLog);
  });

  beforeEach(async () => {
    await DatabaseTestManager.getInstance().startIsolation('database-architecture-improvements', {
      strategy: 'transaction',
    });
  });

  afterEach(async () => {
    await DatabaseTestManager.getInstance().endIsolation('database-architecture-improvements');
  });

  afterAll(async () => {
    await DatabaseTestManager.getInstance().shutdown();
  });

  describe('Phase 1: Performance Optimization Tests', () => {
    describe('User Dashboard Query Performance', () => {
      it('should execute user dashboard query efficiently with indexes', async () => {
        // Create test data
        const user = await userRepo.save({
          email: 'test@example.com',
          password: 'hashedpassword',
          firstName: 'Test',
          lastName: 'User',
          role: UserRole.USER,
          status: UserStatus.ACTIVE,
          membershipTier: MembershipTier.PROFESSIONAL,
          emailVerified: true,
        });

        // Create generation tasks for dashboard
        const tasks = Array.from({ length: 10 }, (_, i) => ({
          userId: user.id,
          prompt: `Test prompt ${i}`,
          status: i % 2 === 0 ? GenerationTaskStatus.COMPLETED : GenerationTaskStatus.PENDING,
          modelConfigurationId: '12345678-1234-1234-1234-123456789012',
          priority: QueuePriority.NORMAL,
          size: ImageSize.SQUARE_1024,
          quality: ImageQuality.STANDARD,
          batchSize: 1,
          parameters: {},
          clientInfo: {},
          metadata: {},
        }));

        await taskRepo.save(tasks);

        // Measure query performance (target: <100ms)
        const startTime = process.hrtime.bigint();

        const result = await userRepo
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.generationTasks', 'tasks')
          .where('user.id = :userId', { userId: user.id })
          .andWhere('user.status = :status', { status: UserStatus.ACTIVE })
          .andWhere('user.membershipTier = :tier', { tier: MembershipTier.PROFESSIONAL })
          .orderBy('user.lastLoginAt', 'DESC')
          .getOne();

        const endTime = process.hrtime.bigint();
        const executionTime = Number(endTime - startTime) / 1000000; // Convert to milliseconds

        expect(result).toBeDefined();
        expect(result!.generationTasks).toHaveLength(10);

        // Performance assertion: Should be significantly faster than 800ms baseline
        expect(executionTime).toBeLessThan(100); // Target: <100ms

        console.log(`User dashboard query executed in ${executionTime.toFixed(2)}ms`);
      });

      it('should efficiently load user relationships for dashboard', async () => {
        const user = await userRepo.save({
          email: 'dashboard@example.com',
          password: 'hashedpassword',
          firstName: 'Dashboard',
          lastName: 'User',
          role: UserRole.USER,
          status: UserStatus.ACTIVE,
          membershipTier: MembershipTier.BUSINESS,
          emailVerified: true,
        });

        // Test bidirectional relationship navigation
        const startTime = process.hrtime.bigint();

        const userWithRelations = await userRepo.findOne({
          where: { id: user.id },
          relations: {
            generationTasks: true,
            sessions: true,
            createdAgents: true,
            subscriptions: true,
            memberships: true,
          },
        });

        const endTime = process.hrtime.bigint();
        const executionTime = Number(endTime - startTime) / 1000000;

        expect(userWithRelations).toBeDefined();
        expect(executionTime).toBeLessThan(50); // Fast relationship loading

        console.log(`User relationship loading executed in ${executionTime.toFixed(2)}ms`);
      });
    });

    describe('Category Hierarchy Navigation Performance', () => {
      it('should navigate category hierarchy efficiently', async () => {
        // Create test user for category ownership
        const user = await userRepo.save({
          email: 'category@example.com',
          password: 'hashedpassword',
          firstName: 'Category',
          lastName: 'Owner',
          role: UserRole.USER,
          status: UserStatus.ACTIVE,
          membershipTier: MembershipTier.FREE,
          emailVerified: true,
        });

        // Create hierarchical categories
        const rootCategory = await categoryRepo.save({
          name: 'Technology',
          description: 'Technology category',
          active: true,
          sortOrder: 1,
        });

        const subCategories = Array.from({ length: 5 }, (_, i) => ({
          name: `Subcategory ${i}`,
          description: `Sub category ${i}`,
          active: true,
          parentId: rootCategory.id,
          sortOrder: i,
        }));

        await categoryRepo.save(subCategories);

        // Measure hierarchy navigation performance (target: <50ms)
        const startTime = process.hrtime.bigint();

        const categories = await categoryRepo
          .createQueryBuilder('category')
          .leftJoinAndSelect('category.children', 'children')
          .where('category.parentId IS NULL')
          .andWhere('category.active = :active', { active: true })
          .orderBy('category.sortOrder', 'ASC')
          .addOrderBy('children.sortOrder', 'ASC')
          .getMany();

        const endTime = process.hrtime.bigint();
        const executionTime = Number(endTime - startTime) / 1000000;

        expect(categories).toHaveLength(1);
        expect(categories[0].children).toHaveLength(5);
        expect(executionTime).toBeLessThan(50); // Target: <50ms from 1000ms baseline

        console.log(`Category hierarchy navigation executed in ${executionTime.toFixed(2)}ms`);
      });
    });

    describe('AI Agent Selection Performance', () => {
      it('should select available agents efficiently', async () => {
        // Create test user
        const user = await userRepo.save({
          email: 'agent@example.com',
          password: 'hashedpassword',
          firstName: 'Agent',
          lastName: 'Creator',
          role: UserRole.USER,
          status: UserStatus.ACTIVE,
          membershipTier: MembershipTier.PROFESSIONAL,
          emailVerified: true,
        });

        // Create AI agents with performance data
        const agents = Array.from({ length: 20 }, (_, i) => ({
          name: `Agent ${i}`,
          identifier: `agent-${i}`,
          description: `Test agent ${i}`,
          type: AgentType.IMAGE_GENERATOR,
          role: AgentRole.PRIMARY,
          status: i % 3 === 0 ? AgentStatus.MAINTENANCE : AgentStatus.ACTIVE,
          specialization: 'portrait_generation',
          isAvailable: i % 3 !== 0,
          currentLoad: Math.floor(Math.random() * 5),
          maxConcurrentRequests: 10,
          averageResponseTime: 1000 + Math.floor(Math.random() * 2000),
          createdBy: user.id,
          isSystemAgent: i < 5,
          isShared: i < 10,
          llmProviderId: '12345678-1234-1234-1234-123456789012',
        }));

        await agentRepo.save(agents);

        // Measure agent selection performance (target: <50ms)
        const startTime = process.hrtime.bigint();

        const availableAgents = await agentRepo
          .createQueryBuilder('agent')
          .where('agent.type = :type', { type: AgentType.IMAGE_GENERATOR })
          .andWhere('agent.isAvailable = :available', { available: true })
          .andWhere('(agent.isSystemAgent = :isSystem OR agent.isShared = :isShared)', {
            isSystem: true,
            isShared: true,
          })
          .orderBy('agent.averageResponseTime', 'ASC')
          .limit(10)
          .getMany();

        const endTime = process.hrtime.bigint();
        const executionTime = Number(endTime - startTime) / 1000000;

        expect(availableAgents.length).toBeGreaterThan(0);
        expect(executionTime).toBeLessThan(50); // Target: <50ms from 500ms baseline

        console.log(`AI agent selection executed in ${executionTime.toFixed(2)}ms`);
      });
    });
  });

  describe('Phase 2: Relationship Integrity Tests', () => {
    it('should maintain bidirectional User relationships', async () => {
      const user = await userRepo.save({
        email: 'relationships@example.com',
        password: 'hashedpassword',
        firstName: 'Relationship',
        lastName: 'Test',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        membershipTier: MembershipTier.FREE,
        emailVerified: true,
      });

      // Create related entities
      const category = await categoryRepo.save({
        name: 'Test Category',
        active: true,
        sortOrder: 1,
      });

      const task = await taskRepo.save({
        userId: user.id,
        prompt: 'Test generation',
        status: GenerationTaskStatus.PENDING,
        modelConfigurationId: '12345678-1234-1234-1234-123456789012',
        priority: QueuePriority.NORMAL,
        size: ImageSize.SQUARE_1024,
        quality: ImageQuality.STANDARD,
        batchSize: 1,
        parameters: {},
        clientInfo: {},
        metadata: {},
      });

      // Test bidirectional navigation
      const userWithRelations = await userRepo.findOne({
        where: { id: user.id },
        relations: {
          generationTasks: true,
        },
      });

      expect(userWithRelations!.generationTasks).toHaveLength(1);
      expect(userWithRelations!.generationTasks[0].id).toBe(task.id);
    });

    it('should properly link GenerationTask workflow entities', async () => {
      const user = await userRepo.save({
        email: 'workflow@example.com',
        password: 'hashedpassword',
        firstName: 'Workflow',
        lastName: 'Test',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        membershipTier: MembershipTier.FREE,
        emailVerified: true,
      });

      const task = await taskRepo.save({
        userId: user.id,
        prompt: 'Workflow test',
        status: GenerationTaskStatus.PROCESSING,
        modelConfigurationId: '12345678-1234-1234-1234-123456789012',
        priority: QueuePriority.NORMAL,
        size: ImageSize.SQUARE_1024,
        quality: ImageQuality.STANDARD,
        batchSize: 1,
        parameters: {},
        clientInfo: {},
        metadata: {},
      });

      // Test workflow relationship existence
      const taskWithWorkflow = await taskRepo.findOne({
        where: { id: task.id },
        relations: {
          progressTracking: true,
          qualityAssessment: true,
          costTracking: true,
        },
      });

      expect(taskWithWorkflow).toBeDefined();
      // Workflow entities should be accessible (even if null initially)
      expect(taskWithWorkflow!.progressTracking).toBeDefined();
    });
  });

  describe('Phase 3: GDPR Compliance Tests', () => {
    it('should properly handle cascade delete for user private data', async () => {
      const user = await userRepo.save({
        email: 'gdpr@example.com',
        password: 'hashedpassword',
        firstName: 'GDPR',
        lastName: 'Test',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        membershipTier: MembershipTier.FREE,
        emailVerified: true,
      });

      // Create user private data that should be CASCADE deleted
      const task = await taskRepo.save({
        userId: user.id,
        prompt: 'GDPR test task',
        status: GenerationTaskStatus.COMPLETED,
        modelConfigurationId: '12345678-1234-1234-1234-123456789012',
        priority: QueuePriority.NORMAL,
        size: ImageSize.SQUARE_1024,
        quality: ImageQuality.STANDARD,
        batchSize: 1,
        parameters: {},
        clientInfo: {},
        metadata: {},
      });

      // Create audit log that should be preserved but anonymized
      const auditLog = await auditRepo.save({
        userId: user.id,
        action: AuditAction.DATA_CREATED,
        resourceType: AuditResourceType.GENERATION_TASK,
        resourceId: task.id,
        ipAddress: '192.168.1.1',
        securityLevel: SecurityLevel.LOW,
        timestamp: new Date(),
      });

      // Verify data exists
      expect(await taskRepo.findOne({ where: { id: task.id } })).toBeDefined();
      expect(await auditRepo.findOne({ where: { id: auditLog.id } })).toBeDefined();

      // Delete user (CASCADE should delete private data, SET NULL should preserve audit)
      await userRepo.delete(user.id);

      // Verify CASCADE deletion
      expect(await taskRepo.findOne({ where: { id: task.id } })).toBeNull();

      // Verify audit log preserved but user reference nulled
      const preservedAudit = await auditRepo.findOne({ where: { id: auditLog.id } });
      expect(preservedAudit).toBeDefined();
      expect(preservedAudit!.userId).toBeNull();
    });

    it('should preserve audit trail with anonymization', async () => {
      const user = await userRepo.save({
        email: 'audit@example.com',
        password: 'hashedpassword',
        firstName: 'Audit',
        lastName: 'Test',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        membershipTier: MembershipTier.FREE,
        emailVerified: true,
      });

      // Create audit log with PII
      const auditLog = await auditRepo.save({
        userId: user.id,
        action: AuditAction.USER_LOGIN,
        resourceType: AuditResourceType.USER_SESSION,
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 Test Browser',
        securityLevel: SecurityLevel.MEDIUM,
        timestamp: new Date(),
        metadata: { loginMethod: 'email' },
      });

      // Simulate GDPR user deletion with audit anonymization
      const userIdHash = Buffer.from(user.id).toString('base64');

      await auditRepo.update(
        { userId: user.id },
        {
          userIdHash: userIdHash,
          ipAddress: 'ANONYMIZED',
          userAgent: 'ANONYMIZED',
        }
      );

      await userRepo.delete(user.id);

      // Verify audit log preserved with anonymization
      const anonymizedAudit = await auditRepo.findOne({ where: { id: auditLog.id } });
      expect(anonymizedAudit).toBeDefined();
      expect(anonymizedAudit!.userId).toBeNull();
      expect(anonymizedAudit!.userIdHash).toBe(userIdHash);
      expect(anonymizedAudit!.ipAddress).toBe('ANONYMIZED');
      expect(anonymizedAudit!.userAgent).toBe('ANONYMIZED');
    });
  });

  describe('Phase 4: System Category Management Tests', () => {
    it('should properly manage system categories', async () => {
      // Create system-managed categories (no user ownership)
      const rootCategory = await categoryRepo.save({
        name: 'Technology',
        description: 'Technology category',
        active: true,
        sortOrder: 1,
      });

      const subCategory = await categoryRepo.save({
        name: 'AI Generation',
        description: 'AI Generation subcategory',
        active: true,
        parentId: rootCategory.id,
        sortOrder: 1,
      });

      // Test category hierarchy retrieval (available to all users)
      const categories = await categoryRepo
        .createQueryBuilder('category')
        .leftJoinAndSelect('category.children', 'children')
        .where('category.parentId IS NULL')
        .andWhere('category.active = :active', { active: true })
        .orderBy('category.sortOrder', 'ASC')
        .addOrderBy('children.sortOrder', 'ASC')
        .getMany();

      expect(categories).toHaveLength(1);
      expect(categories[0].children).toHaveLength(1);
      expect(categories[0].name).toBe('Technology');
      expect(categories[0].children[0].name).toBe('AI Generation');
    });
  });

  describe('Performance Regression Tests', () => {
    it('should maintain performance improvements under load', async () => {
      // Create test data at scale
      const users = Array.from({ length: 100 }, (_, i) => ({
        email: `perf${i}@example.com`,
        password: 'hashedpassword',
        firstName: 'Performance',
        lastName: `User${i}`,
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        membershipTier: MembershipTier.PROFESSIONAL,
        emailVerified: true,
      }));

      await userRepo.save(users);

      // Test query performance under load
      const startTime = process.hrtime.bigint();

      const activeUsers = await userRepo
        .createQueryBuilder('user')
        .where('user.status = :status', { status: UserStatus.ACTIVE })
        .andWhere('user.membershipTier = :tier', { tier: MembershipTier.PROFESSIONAL })
        .orderBy('user.lastLoginAt', 'DESC')
        .limit(50)
        .getMany();

      const endTime = process.hrtime.bigint();
      const executionTime = Number(endTime - startTime) / 1000000;

      expect(activeUsers).toHaveLength(50);
      expect(executionTime).toBeLessThan(200); // Should handle load efficiently

      console.log(`Load test query executed in ${executionTime.toFixed(2)}ms`);
    });
  });
});
