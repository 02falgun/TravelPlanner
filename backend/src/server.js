const http = require("http");
const app = require("./app");
const { PORT } = require("./config/env");
const { connectDatabase } = require("./config/db");
const { configureSocket } = require("./config/socket");
const { seedInitialData } = require("./utils/seed");
const Destination = require("./models/Destination");
const Expense = require("./models/Expense");
const Trip = require("./models/Trip");

async function seedCommonCollections() {
  const destinationCount = await Destination.countDocuments();
  if (!destinationCount) {
    await Destination.insertMany([
      { name: "Pokhara", country: "Nepal", description: "Lakeside city with Himalayan views" },
      { name: "Mustang", country: "Nepal", description: "High-altitude desert and ancient culture" },
      { name: "Chitwan", country: "Nepal", description: "Wildlife safaris and jungle adventures" },
    ]);
  }

  const expenseCount = await Expense.countDocuments();
  if (!expenseCount) {
    await Expense.insertMany([
      { title: "Accommodation", amount: 75 },
      { title: "Transport", amount: 40 },
      { title: "Food", amount: 35 },
    ]);
  }
}

async function start() {
  await connectDatabase();
  await Trip.syncIndexes();
  await seedInitialData();
  await seedCommonCollections();

  const server = http.createServer(app);
  configureSocket(server);

  server.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend server running on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start backend:", error.message);
  process.exit(1);
});
