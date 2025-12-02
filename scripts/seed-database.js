import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, setDoc } from 'firebase/firestore'

const firebaseConfig = {
  // Votre configuration Firebase
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

const seedBooks = async () => {
  const books = [
    {
      id: 'anatomie-7eme',
      title: 'ANATOMIE 7ème',
      description: 'Introduction complète à l\'anatomie humaine pour les élèves de 7ème année.',
      author: 'Dr. Marie Laurent',
      theme: 'Science de la Vie et de la Terre',
      language: 'fr',
      difficulty: 'intermediate',
      estimatedTime: 120,
      chapters: [
        {
          id: 'ch1',
          title: 'Introduction à l\'anatomie',
          content: '<h2>Qu\'est-ce que l\'anatomie ?</h2><p>L\'anatomie est la science qui étudie la structure du corps humain...</p>',
          order: 1,
          duration: 20,
          objectives: ['Comprendre les bases de l\'anatomie', 'Identifier les systèmes principaux'],
          keywords: ['anatomie', 'corps humain', 'structure']
        },
        // ... autres chapitres
      ],
      coverImage: '/covers/anatomie.jpg',
      tags: ['SVT', 'Médecine', 'Biologie'],
      published: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    // ... autres livres
  ]

  for (const book of books) {
    await setDoc(doc(db, 'books', book.id), book)
    console.log(`Book ${book.title} added`)
  }
}

const seedQuizzes = async () => {
  const quizzes = [
    {
      id: 'quiz-anatomie-7eme',
      bookId: 'anatomie-7eme',
      title: 'Quiz d\'anatomie 7ème',
      description: 'Testez vos connaissances en anatomie humaine',
      questions: [
        {
          id: 'q1',
          text: 'Combien de systèmes principaux compose le corps humain ?',
          type: 'multiple-choice',
          options: [
            { id: 'a1', text: '8 systèmes' },
            { id: 'a2', text: '10 systèmes' },
            { id: 'a3', text: '12 systèmes' },
            { id: 'a4', text: '14 systèmes' }
          ],
          correctOptionId: 'a3',
          explanation: 'Le corps humain est composé de 12 systèmes principaux qui travaillent ensemble.',
          points: 10,
          difficulty: 'easy'
        },
        // ... autres questions
      ],
      timeLimit: 1800,
      passingScore: 70,
      maxAttempts: 3,
      shuffleQuestions: true,
      shuffleAnswers: true,
      showResults: true,
      createdAt: new Date()
    }
  ]

  for (const quiz of quizzes) {
    await setDoc(doc(db, 'quizzes', quiz.id), quiz)
    console.log(`Quiz ${quiz.title} added`)
  }
}

// Exécution
const seedDatabase = async () => {
  try {
    await seedBooks()
    await seedQuizzes()
    console.log('Database seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('Error seeding database:', error)
    process.exit(1)
  }
}

seedDatabase()