import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@snoopychat.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "SnoopyAdmin2026!";
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Snoopy",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  await prisma.profile.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      displayName: "Snoopy",
      bio: "Escritor, sonhador e amante de typewriters. Bem-vindo ao meu cantinho na doghouse! ✨ Good grief, what a life!",
      location: "Doghouse, USA",
      website: "https://snoopychat.vercel.app",
    },
  });

  const existingPosts = await prisma.post.count({ where: { authorId: admin.id } });

  if (existingPosts === 0) {
    await prisma.post.createMany({
      data: [
        {
          title: "Bem-vindos ao SNOOPYCHAT!",
          slug: "bem-vindos-ao-snoopychat",
          content: `<h2>Olá, amigos!</h2><p>Este é o <strong>SNOOPYCHAT</strong>, meu cantinho na internet inspirado nas histórias de Charlie Brown, Woodstock e toda a turma.</p><p>Aqui você pode ler meus posts, deixar comentários, curtir e reagir com emojis. Good grief, que aventura!</p><blockquote>Às vezes preciso ficar sozinho na minha doghouse pensando na vida...</blockquote><p>Espero que gostem! 🐾</p>`,
          excerpt: "Bem-vindos ao meu novo blog social com tema Snoopy!",
          status: "PUBLISHED",
          publishedAt: new Date(),
          authorId: admin.id,
          viewCount: 42,
        },
        {
          title: "Um dia perfeito para voar um kite",
          slug: "um-dia-perfeito-para-voar-um-kite",
          content: `<h2>Charlie Brown e o kite</h2><p>Hoje Charlie Brown tentou voar um kite pela enésima vez. Spoiler: o kite ficou preso na árvore de novo. 🪁</p><p>Mas isso não importa — o importante é tentar, não é?</p><ul><li>Acordar cedo</li><li>Tomar café da manhã</li><li>Tentar voar o kite</li><li>Contar histórias na doghouse</li></ul><p>Woodstock concordou comigo. 🐤</p>`,
          excerpt: "Reflexões sobre tentativas, kites e amizade.",
          status: "PUBLISHED",
          publishedAt: new Date(Date.now() - 86400000),
          authorId: admin.id,
          viewCount: 28,
        },
        {
          title: "Rascunho: Ideias para novos posts",
          slug: "rascunho-ideias-para-novos-posts",
          content: `<p>Ideias:</p><ol><li>A filosofia da doghouse</li><li>Por que Woodstock é o melhor amigo</li><li>As aventuras do Flying Ace</li></ol>`,
          excerpt: "Brainstorm de ideias futuras.",
          status: "DRAFT",
          authorId: admin.id,
          viewCount: 0,
        },
      ],
    });
  }

  console.log("✅ Seed concluído!");
  console.log(`   Admin: ${adminEmail}`);
  console.log(`   Senha: ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
