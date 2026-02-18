import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title:         z.string(),
    publishedAt:   z.string(),
    excerpt:       z.string(),
    featuredImage: z.string(),
    tags:          z.array(z.string()),
    author:        z.string().optional().default('Oregon SMB Directory'),
    metaTitle:     z.string().optional(),
    metaDesc:      z.string().optional(),
    draft:         z.boolean().optional().default(false),
  }),
});

export const collections = { blog };
