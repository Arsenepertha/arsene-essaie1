import { firebaseService } from './firebase'

export const getLeaderboard = async () => {
  try {
    const leaderboard = [
      { 
        userId: '1', 
        displayName: 'Marie K.', 
        points: 2450, 
        level: 5,
        avatar: '👩‍🎓'
      },
      { 
        userId: '2', 
        displayName: 'Pierre L.', 
        points: 1980, 
        level: 4,
        avatar: '👨‍🎓'
      },
      { 
        userId: '3', 
        displayName: 'Sophie M.', 
        points: 1750, 
        level: 4,
        avatar: '👩‍🔬'
      },
      { 
        userId: '4', 
        displayName: 'Thomas B.', 
        points: 1620, 
        level: 3,
        avatar: '👨‍🔬'
      },
      { 
        userId: '5', 
        displayName: 'Julie R.', 
        points: 1480, 
        level: 3,
        avatar: '👩‍🏫'
      }
    ]
    
    return { 
      success: true, 
      data: {
        leaderboard,
        userRank: 15,
        totalPlayers: 1234
      }
    }
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || 'Failed to fetch leaderboard' 
    }
  }
}

export const getUserQuizResults = async (userId: string) => {
  try {
    const result = await firebaseService.getUserQuizResults(userId)
    return result
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || 'Failed to fetch quiz results' 
    }
  }
}