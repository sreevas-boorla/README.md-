const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@taskmanager.com' },
    update: {},
    create: {
      email: 'admin@taskmanager.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  // Create regular user
  const userPassword = await bcrypt.hash('user123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@taskmanager.com' },
    update: {},
    create: {
      email: 'user@taskmanager.com',
      name: 'John Doe',
      password: userPassword,
      role: 'USER',
    },
  });

  // Create sample tasks
  const existingTasks = await prisma.task.count();
  if (existingTasks === 0) {
    const sampleTasks = [
      {
        title: 'Set up project repository',
        description: 'Initialize Git repo and push to GitHub',
        status: 'COMPLETED',
        priority: 'HIGH',
        userId: user.id,
      },
      {
        title: 'Design database schema',
        description: 'Create Prisma schema with User and Task models',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        userId: user.id,
      },
      {
        title: 'Write API documentation',
        description: 'Document all endpoints with Swagger',
        status: 'PENDING',
        priority: 'MEDIUM',
        userId: user.id,
      },
    ];
    for (const task of sampleTasks) {
      await prisma.task.create({ data: task });
    }
  }

  console.log('✅ Seeding complete!');
  console.log(`   Admin: admin@taskmanager.com / admin123`);
  console.log(`   User:  user@taskmanager.com / user123`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
