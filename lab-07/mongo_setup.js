const { MongoClient } = require('mongodb');
const uri = process.env.DB_URI || 'mongodb://127.0.0.1:27017/student_db';
const group = { _id: 'lab07-web21', name: 'WEB-21', curator: 'Mr. Smith', students_count: 28 };
const students = [
  { _id: 'lab07-olena', name: 'Олена', specialty: 'Frontend', group: 'WEB-21' },
  { _id: 'lab07-mykola', name: 'Микола', specialty: 'Backend', group: 'WEB-21' },
  { _id: 'lab07-iryna', name: 'Ірина', specialty: 'QA', group: 'QA-22' },
];

async function createAndInsertData(db) {
  const names = await db.listCollections({}, { nameOnly: true }).toArray();
  if (!names.some(collection => collection.name === 'groups')) {
    await db.createCollection('groups');
  }
  console.log('Колекція groups готова.');

  // При повторному запуску перевставляємо лише записи цієї роботи.
  await db.collection('groups').deleteOne({ _id: group._id });
  const insertedGroup = await db.collection('groups').insertOne(group);
  console.log('insertOne: ' + insertedGroup.insertedId);

  const collection = db.collection('students');
  await collection.deleteMany({ _id: { $in: students.map(student => student._id) } });
  const insertedStudents = await collection.insertMany(students);
  console.log('insertMany: ' + insertedStudents.insertedCount + ' студенти');
}

async function findAllStudents(db) {
  const result = await db.collection('students').find({}).toArray();
  console.log('find: ' + result.map(student => student.name).join(', '));
}

async function findFrontendStudents(db) {
  const result = await db.collection('students').find({ specialty: 'Frontend' }).toArray();
  console.log('find Frontend: ' + result.map(student => student.name).join(', '));
}

async function updateSingleGroup(db) {
  const result = await db.collection('groups').updateOne(
    { name: 'WEB-21', _id: group._id }, { $set: { curator: 'Dr. Black' } },
  );
  console.log('updateOne: ' + result.modifiedCount + ' група');
}

async function updateStudentsAge(db) {
  const result = await db.collection('students').updateMany({}, { $set: { age: 20 } });
  console.log('updateMany: ' + result.modifiedCount + ' студенти, вік 20');
}

async function deleteOneStudent(db) {
  const result = await db.collection('students').deleteOne({ name: 'Ірина', _id: 'lab07-iryna' });
  console.log('deleteOne: ' + result.deletedCount + ' студентка');
}

async function dropCoursesCollection(db) {
  const existing = await db.listCollections({ name: 'courses' }).hasNext();
  if (existing) {
    console.log('Колекція courses вже існує. Використайте окрему навчальну базу.');
    return;
  }
  await db.createCollection('courses');
  console.log('drop courses: ' + await db.collection('courses').drop());
}

async function runMongoDBSetup() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    await client.db('admin').command({ ping: 1 });
    const db = client.db();
    console.log('Підключено до MongoDB, база ' + db.databaseName + '.');
    await createAndInsertData(db);
    await findAllStudents(db);
    await findFrontendStudents(db);
    await updateSingleGroup(db);
    await updateStudentsAge(db);
    await deleteOneStudent(db);
    await dropCoursesCollection(db);
  } finally {
    await client.close();
    console.log('З’єднання закрито.');
  }
}

runMongoDBSetup().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
