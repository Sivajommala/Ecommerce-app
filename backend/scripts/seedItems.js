const { sequelize } = require('../config/db');
const Item = require('../models/Item');

const seedItems = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const items = [
      {
        name: 'Blue T-Shirt',
        price: 19.99,
        category: 'Clothing',
        imageUrl: 'https://picsum.photos/id/1/200/200',
      },
      {
        name: 'Wireless Headphones',
        price: 59.99,
        category: 'Electronics',
        imageUrl: 'https://picsum.photos/id/21/200/200',
      },
      {
        name: 'Running Shoes',
        price: 79.99,
        category: 'Footwear',
        imageUrl: 'https://picsum.photos/id/30/200/200',
      },
      {
        name: 'Backpack',
        price: 29.99,
        category: 'Accessories',
        imageUrl: 'https://picsum.photos/id/40/200/200',
      },
      {
        name: 'Smartphone',
        price: 299.99,
        category: 'Electronics',
        imageUrl: 'https://picsum.photos/id/50/200/200',
      },
    ];

    await Item.bulkCreate(items, { ignoreDuplicates: true });
    console.log('Items seeded successfully');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding items:', err);
    process.exit(1);
  }
};

seedItems();