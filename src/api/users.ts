import { firebaseService } from './firebase'

export const getUserDocument = async (userId: string) => {
  return await firebaseService.getUserDocument(userId)
}

export const getUserStats = async (userId: string) => {
  const result = await firebaseService.getUserDocument(userId)
  if (result.success && result.data) {
    return { success: true, data: result.data.stats }
  }
  return result
}

export const getRecentActivity = async () => {
  return { 
    success: true, 
    data: [
      { 
        type: 'quiz_completed', 
        bookTitle: 'Anatomie 7ème', 
        score: 95, 
        time: '2024-01-15T10:30:00',
        id: '1'
      },
      { 
        type: 'book_started', 
        bookTitle: 'Botanique 8ème', 
        time: '2024-01-14T14:20:00',
        id: '2'
      },
    ]
  }
}