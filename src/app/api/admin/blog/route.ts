import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import getDb from '@/lib/db';
import { notifyNewPost } from '@/lib/discord';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim() || `post-${Date.now()}`;
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json() as {
    title: string; content: string; excerpt?: string; cover_image?: string;
    tags?: string[]; published?: boolean; slug?: string; recommend_score?: number;
  };

  const db = getDb();
  const slug = body.slug || slugify(body.title);

  // 確保 slug 唯一
  let finalSlug = slug;
  let counter = 1;
  while (db.prepare('SELECT id FROM blog_posts WHERE slug = ?').get(finalSlug)) {
    finalSlug = `${slug}-${counter++}`;
  }

  const excerpt = (body as Record<string, unknown>).description as string || body.excerpt || null;
  const result = db.prepare(`
    INSERT INTO blog_posts (slug, title, content, excerpt, cover_image, tags, published, recommend_score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    finalSlug,
    body.title,
    body.content,
    excerpt,
    body.cover_image || null,
    JSON.stringify(body.tags ?? []),
    body.published ? 1 : 0,
    Math.trunc(Number(body.recommend_score) || 0)
  );

  if (body.published) {
    const notified = await notifyNewPost({
      type: 'blog', id: Number(result.lastInsertRowid), title: body.title,
      description: excerpt, coverImage: body.cover_image || null,
    });
    if (notified) db.prepare('UPDATE blog_posts SET discord_notified = 1 WHERE id = ?').run(result.lastInsertRowid);
  }

  return NextResponse.json({ id: result.lastInsertRowid, slug: finalSlug });
}
