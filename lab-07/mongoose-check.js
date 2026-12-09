const mongoose = require('mongoose');
const uri = process.env.DB_URI || 'mongodb://127.0.0.1:27017/student_db';

const studentSchema = new mongoose.Schema({
  _id: String,
  name: String,
  specialty: String,
  group: String,
  age: Number,
}, { collection: 'students' });
const Student = mongoose.model('Student', studentSchema);

async function check() {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    const students = await Student.find().sort({ name: 1 }).lean();
    console.log('Mongoose: ' + students.length + ' студенти залишилось');
    for (const student of students) {
      console.log(student.name + ' · ' + student.specialty + ' · вік ' + student.age);
    }
  } finally {
    await mongoose.disconnect();
  }
}

check().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
