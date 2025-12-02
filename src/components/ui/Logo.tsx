import React from 'react'
import { BookOpen } from 'lucide-react'
import { cn } from '@/utils/cn'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const Logo: React.FC<LogoProps> = ({ size = 'md', className }) => {
  const sizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl'
  }

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center">
        <BookOpen className="text-white" size={24} />
      </div>
      <div>
        <div className={cn('font-bold text-primary', sizes[size])}>ARSENE ESSAIE</div>
        <div className="text-sm text-gray-600">Apprenons pour apprendre</div>
      </div>
    </div>
  )
}

export default Logo