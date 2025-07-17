import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateTemplateMetadataStructure1752690632188 implements MigrationInterface {
    name = 'UpdateTemplateMetadataStructure1752690632188'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "prompt_templates" DROP COLUMN "tags"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "prompt_templates" ADD "tags" text array NOT NULL DEFAULT '{}'`);
    }

}
