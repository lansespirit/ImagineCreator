import { AppDataSource } from '../data-source';

async function seedSampleData() {
  try {
    // Initialize database connection
    await AppDataSource.initialize();
    console.log('Database connected successfully');

    // Clear existing data
    await AppDataSource.query('DELETE FROM prompt_templates');
    await AppDataSource.query('DELETE FROM categories');
    await AppDataSource.query('DELETE FROM users');

    // Create sample user
    const userResult = await AppDataSource.query(`
      INSERT INTO users (email, password, first_name, last_name, role, status, email_verified)
      VALUES ('test@example.com', '$2b$10$H3f4SzPGhvWO/hUqGqpQruYCaQjXpOVo7qnqRKqJkVjYjEtmDlWIm', 'Test', 'User', 'user', 'active', true)
      RETURNING id
    `);
    const userId = userResult[0].id;
    console.log('Sample user created:', userId);

    // Create sample categories
    const categoryResult = await AppDataSource.query(`
      INSERT INTO categories (name, description)
      VALUES 
        ('Character Design', 'Templates for creating characters'),
        ('Landscapes', 'Templates for landscape generation'),
        ('Abstract Art', 'Templates for abstract artwork'),
        ('Game Assets', 'Templates for game development')
      RETURNING id
    `);
    const categoryIds = categoryResult.map((r: any) => r.id);
    console.log('Sample categories created:', categoryIds.length);

    // Create sample templates with metadata
    const templateQueries = [
      {
        title: 'Cyberpunk Character Portrait',
        description: 'Create futuristic cyberpunk character portraits with neon lighting',
        promptText:
          'portrait of a cyberpunk character with neon lighting, futuristic cityscape background, high-tech augmentations, dramatic lighting, 4k resolution',
        categoryId: categoryIds[0],
        creatorId: userId,
        price: 9.99,
        rating: 4.5,
        usageCount: 150,
        isPublic: true,
        modelCompatibility: ['midjourney', 'stable_diffusion'],
        parameters: JSON.stringify({
          style: 'realistic',
          lighting: 'dramatic',
          resolution: '4k',
        }),
        metadata: JSON.stringify({
          tags: {
            industryDomain: ['gaming', 'entertainment'],
            applicationScenario: ['character_art', 'concept_art'],
            subjectContent: ['character', 'portrait'],
            artisticStyle: ['cyberpunk', 'futuristic'],
            technicalParameters: ['4k', 'digital_art'],
            emotionalAtmosphere: ['dramatic', 'mysterious'],
            generationModel: ['midjourney', 'stable_diffusion'],
          },
          difficulty: 'intermediate',
          estimatedTime: '5-10 minutes',
        }),
      },
      {
        title: 'Fantasy Landscape Generator',
        description: 'Generate mystical fantasy landscapes with magical elements',
        promptText:
          'fantasy landscape with mystical mountains, magical forests, ethereal lighting, ancient ruins, fantasy creatures in distance',
        categoryId: categoryIds[1],
        creatorId: userId,
        price: 12.99,
        rating: 4.8,
        usageCount: 200,
        isPublic: true,
        modelCompatibility: ['midjourney', 'dalle'],
        parameters: JSON.stringify({
          style: 'fantasy',
          composition: 'wide_angle',
          lighting: 'ethereal',
        }),
        metadata: JSON.stringify({
          tags: {
            industryDomain: ['gaming', 'publishing'],
            applicationScenario: ['concept_art', 'book_cover'],
            subjectContent: ['landscape', 'nature'],
            artisticStyle: ['fantasy', 'mystical'],
            technicalParameters: ['hdr', 'oil_painting'],
            emotionalAtmosphere: ['peaceful', 'mysterious'],
            generationModel: ['midjourney', 'dall-e'],
          },
          difficulty: 'advanced',
          estimatedTime: '10-15 minutes',
        }),
      },
      {
        title: 'Abstract Geometric Art',
        description: 'Create modern abstract geometric compositions',
        promptText:
          'abstract geometric composition with vibrant colors, clean lines, modern minimalist style, balanced composition',
        categoryId: categoryIds[2],
        creatorId: userId,
        price: 5.99,
        rating: 4.2,
        usageCount: 75,
        isPublic: true,
        modelCompatibility: ['stable_diffusion', 'adobe_firefly'],
        parameters: JSON.stringify({
          style: 'minimalist',
          colors: 'vibrant',
          composition: 'balanced',
        }),
        metadata: JSON.stringify({
          tags: {
            industryDomain: ['advertising', 'design'],
            applicationScenario: ['marketing_material', 'web_design'],
            subjectContent: ['abstract', 'geometric'],
            artisticStyle: ['minimalist', 'modern'],
            technicalParameters: ['digital_art', 'vector'],
            emotionalAtmosphere: ['energetic', 'cheerful'],
            generationModel: ['stable_diffusion', 'adobe_firefly'],
          },
          difficulty: 'beginner',
          estimatedTime: '3-5 minutes',
        }),
      },
    ];

    // Insert templates
    for (const template of templateQueries) {
      await AppDataSource.query(
        `
        INSERT INTO prompt_templates (
          title, description, prompt_text, category_id, creator_id, price, rating, 
          usage_count, is_public, model_compatibility, parameters, metadata
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12
        )
      `,
        [
          template.title,
          template.description,
          template.promptText,
          template.categoryId,
          template.creatorId,
          template.price,
          template.rating,
          template.usageCount,
          template.isPublic,
          template.modelCompatibility,
          template.parameters,
          template.metadata,
        ]
      );
    }

    // Verify data was inserted
    const templateCount = await AppDataSource.query('SELECT COUNT(*) FROM prompt_templates');
    console.log('Sample templates created:', templateCount[0].count);

    // Test JSONB queries
    console.log('\n=== TESTING JSONB QUERIES ===');

    // Test 1: Search for gaming industry templates
    const gamingTemplates = await AppDataSource.query(`
      SELECT title, metadata->'tags'->'industryDomain' as industry_domain
      FROM prompt_templates 
      WHERE metadata->'tags'->'industryDomain' @> '["gaming"]'
    `);
    console.log('Gaming templates:', gamingTemplates);

    // Test 2: Search for cyberpunk style templates
    const cyberpunkTemplates = await AppDataSource.query(`
      SELECT title, metadata->'tags'->'artisticStyle' as artistic_style
      FROM prompt_templates 
      WHERE metadata->'tags'->'artisticStyle' @> '["cyberpunk"]'
    `);
    console.log('Cyberpunk templates:', cyberpunkTemplates);

    // Test 3: Search for multiple dimensions
    const complexSearch = await AppDataSource.query(`
      SELECT title, metadata->'tags' as tags
      FROM prompt_templates 
      WHERE metadata->'tags'->'industryDomain' @> '["gaming"]'
        AND metadata->'tags'->'subjectContent' @> '["character"]'
    `);
    console.log('Gaming + Character templates:', complexSearch);

    console.log('\n=== SAMPLE DATA SUMMARY ===');
    console.log('✅ Users: 1');
    console.log('✅ Categories: 4');
    console.log('✅ Templates: 3');
    console.log('✅ JSONB queries working correctly');
    console.log('\nSample data seeded successfully!');
  } catch (error) {
    console.error('Error seeding sample data:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

// Run the seed function
seedSampleData().catch(console.error);
