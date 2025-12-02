import { firebaseService } from './firebase'

export const getAllBooks = async () => {
  return await firebaseService.getAllBooks()
}

export const getBook = async (bookId: string) => {
  return await firebaseService.getBook(bookId)
}

export const getBookProgress = async (userId: string, bookId: string) => {
  return await firebaseService.getBookProgress(userId, bookId)
}

export const updateBookProgress = async (userId: string, bookId: string, progress: any) => {
  return await firebaseService.updateBookProgress(userId, bookId, progress)
}

export const searchBooks = async (query: string) => {
  // Implémentation de recherche
  const result = await firebaseService.getAllBooks()
  if (result.success && result.data) {
    const filtered = result.data.filter((book: any) =>
      book.title.toLowerCase().includes(query.toLowerCase()) ||
      book.description.toLowerCase().includes(query.toLowerCase()) ||
      book.theme.toLowerCase().includes(query.toLowerCase())
    )
    return { success: true, data: filtered }
  }
  return result
}