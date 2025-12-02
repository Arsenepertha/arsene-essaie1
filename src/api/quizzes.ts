import { firebaseService } from './firebase'

export const getQuiz = async (bookId: string) => {
  return await firebaseService.getQuiz(bookId)
}

export const saveQuizResult = async (userId: string, quizId: string, result: any) => {
  return await firebaseService.saveQuizResult(userId, quizId, result)
}

export const getUserQuizResults = async (userId: string) => {
  return await firebaseService.getUserQuizResults(userId)
}