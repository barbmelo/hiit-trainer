'use client'

import { useEffect, useState } from 'react'

// Types
type Interval = {
  duration: number
  speed: string
  effort: 'Fácil' | 'Moderado' | 'Moderado Alto' | 'Máximo'
}

type WorkoutPreset = {
  id: string
  name: string
  description: string
  level: number
  duration: number
  generate: () => Interval[]
}

const workouts: WorkoutPreset[] = [
  {
    id: 'burn',
    name: '🔥 Queima Rápida',
    description: 'Treino curto pra queimar calorias rápido',
    level: 2,
    duration: 10,
    generate: () => beginnerWorkout(10, 2)
  },
  {
    id: 'resistance',
    name: '🏃 Resistência',
    description: 'Melhora o fôlego e condicionamento',
    level: 3,
    duration: 15,
    generate: () => intermediateWorkout(15, 3)
  },
  {
    id: 'hiit',
    name: '⚡ Sprint HIIT',
    description: 'Alta intensidade com picos fortes',
    level: 4,
    duration: 10,
    generate: () => advancedWorkout(10, 4)
  },
  {
    id: 'insane',
    name: '💀 Insano',
    description: 'Só pros fortes 😏',
    level: 5,
    duration: 25,
    generate: () => advancedWorkout(25, 5)
  }
]

const playBeep = () => {
  const audio = new Audio('/beep.mp3')
  audio.play()
}

const saveWorkout = (workout: Interval[]) => {
  const saved = JSON.parse(localStorage.getItem('workouts') || '[]')

  const newWorkout = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    workout
  }

  localStorage.setItem(
    'workouts',
    JSON.stringify([newWorkout, ...saved])
  )
}

const beginnerWorkout = (duration: number, level: number): Interval[] => {
  const intervals: Interval[] = []

  for (let i = 0; i < duration; i++) {
    intervals.push({
      duration: 5,
      speed: `${4 + level}-${5 + level} km/h`,
      effort: 'Fácil'
    })

    intervals.push({
      duration: 5,
      speed: `${6 + level}-${7 + level} km/h`,
      effort: 'Moderado'
    })
  }

  return intervals
}

const intermediateWorkout = (duration: number, level: number): Interval[] => {
  const intervals: Interval[] = []

  for (let i = 0; i < duration; i++) {
    intervals.push({
      duration: 5,
      speed: `${5 + level}-${6 + level} km/h`,
      effort: 'Fácil'
    })

    intervals.push({
      duration: 5,
      speed: `${7 + level}-${8 + level} km/h`,
      effort: 'Moderado'
    })

    intervals.push({
      duration: 5,
      speed: `${9 + level}-${10 + level} km/h`,
      effort: 'Moderado Alto'
    })
  }

  return intervals
}

const advancedWorkout = (duration: number, level: number): Interval[] => {
  const intervals: Interval[] = []

  for (let i = 0; i < duration; i++) {
    intervals.push({
      duration: 5,
      speed: `${6 + level}-${7 + level} km/h`,
      effort: 'Fácil'
    })

    intervals.push({
      duration: 5,
      speed: `${9 + level}-${10 + level} km/h`,
      effort: 'Moderado Alto'
    })

    intervals.push({
      duration: 5,
      speed: `${12 + level}-${14 + level} km/h`,
      effort: 'Máximo'
    })

    intervals.push({
      duration: 5,
      speed: `${12 + level}-${14 + level} km/h`,
      effort: 'Máximo'
    })
  }

  return intervals
}

const generateWorkout = (duration: number, level: number): Interval[] => {
  if (level <= 2) return beginnerWorkout(duration, level)
  if (level <= 4) return intermediateWorkout(duration, level)
  return advancedWorkout(duration, level)
}


export default function Home() {

  const [isTransitioning, setIsTransitioning] = useState(false)
  const [workout, setWorkout] = useState<Interval[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [screen, setScreen] = useState<'select' | 'workout'>('select')
  const [duration, setDuration] = useState(10)
  const [level, setLevel] = useState(5)

  if (screen === 'workout' && workout.length === 0) return null

  // timer effect
  useEffect(() => {
    if (!isRunning || workout.length === 0) return

    const timeout = setTimeout(() => {
      if (timeLeft > 0) {
        setTimeLeft((t) => t - 1)
        return
      }

      // troca de bloco

      const nextIndex = currentIndex + 1

      if (nextIndex < workout.length) {
        playBeep()

        if (navigator.vibrate) {
          navigator.vibrate(200)
        }

        setIsTransitioning(true)

        setCurrentIndex(nextIndex)
        setTimeLeft(workout[nextIndex].duration)

        setTimeout(() => {
          setIsTransitioning(false)
        }, 300)
      } else {
        setIsRunning(false)
      }
    }, 1000)

    return () => clearTimeout(timeout)
  }, [timeLeft, isRunning, currentIndex, workout])

  // helpers
  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60)
    const sec = seconds % 60
    return `${min}:${sec.toString().padStart(2, '0')}`
  }
  console.log(workout)
  const current = workout[currentIndex]
  const next = currentIndex + 1 < workout.length
    ? workout[currentIndex + 1]
    : null

  // screen: selection
  if (screen === 'select') {
  return (
    <div className="h-screen bg-black text-white p-6">
      <h1 className="text-3xl mb-6">Escolha seu treino</h1>

      <div className="flex flex-col gap-4">
        {workouts.map((w) => (
          <div
            key={w.id}
            onClick={() => {
              const generated = w.generate()
              setWorkout(generated)
              setCurrentIndex(0)
              setTimeLeft(generated[0].duration)
              setScreen('workout')
              setIsRunning(true)
            }}
            className="bg-gray-800 p-4 rounded-xl cursor-pointer active:scale-95 transition"
          >
            <p className="text-xl font-bold">{w.name}</p>
            <p className="text-sm opacity-70">{w.description}</p>
            <p className="text-xs mt-2 opacity-50">
              {w.duration} min • nível {w.level}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
  const effortStyles = {
    'Fácil': {
      bg: 'bg-blue-500',
      text: 'text-blue-300'
    },
    'Moderado': {
      bg: 'bg-green-500',
      text: 'text-green-300'
    },
    'Moderado Alto': {
      bg: 'bg-yellow-500',
      text: 'text-yellow-300'
    },
    'Máximo': {
      bg: 'bg-red-600',
      text: 'text-red-300'
    }
  }

  const style = effortStyles[current.effort]

  const totalTime = workout.reduce((acc, i) => acc + i.duration, 0)
  const elapsedTime =
    workout.slice(0, currentIndex).reduce((acc, i) => acc + i.duration, 0) +
    (current.duration - timeLeft)

  // screen: workout
  return (
    <div
      className={`
    h-screen flex flex-col items-center justify-center text-white p-6
    transition-all duration-300
    ${style.bg}
    ${isTransitioning ? 'scale-105 opacity-70' : 'scale-100 opacity-100'}
  `}
    >

      <button
        onClick={() => {
            setScreen('select')
            setIsRunning(false)
          }
        }
        className="absolute top-4 left-4"
      >
        ← Voltar
      </button>
      <div className="w-full h-2 rounded mt-6 overflow-hidden bg-white/20">
        <div
          className="h-full bg-white transition-all duration-1000 ease-linear"
          style={{
            width: `${((current.duration - timeLeft) / current.duration) * 100}%`
          }}
        />
      </div>
      <br />
      <h1 className="text-7xl font-bold mb-6 animate-pulse">
        {formatTime(timeLeft)}
      </h1>

      <p className="text-3xl mb-2">{current.speed}</p>
      <p className={`text-2xl font-semibold mb-8 ${style.text}`}>
        {current.effort}
      </p>

      {next && (
        <div className="mt-6 p-4 bg-white/10 rounded-xl text-center backdrop-blur">
          <p className="text-xs uppercase tracking-wide opacity-70">
            Próximo
          </p>
          <p className="text-lg font-bold">
            {next.effort}
          </p>
          <p className="text-sm opacity-80">
            {next.speed}
          </p>
        </div>
      )}
      <br />

      <p className="text-sm opacity-80 mb-2">
        Bloco {currentIndex + 1} de {workout.length}
      </p>

      {currentIndex === workout.length - 1 && (
        <p className="mt-4 text-lg animate-pulse">
          🏁 Último bloco!
        </p>
      )}

      <div className="w-full bg-white/10 h-2 rounded mt-2">
        <div
          className="bg-white h-2 rounded transition-all duration-500"
          style={{
            width: `${((currentIndex + 1) / workout.length) * 100}%`
          }}
        />
      </div>

      <p className="text-xs opacity-70">
        {Math.floor(elapsedTime / 60)} / {Math.floor(totalTime / 60)} min
      </p>

      <br />

      <div className="flex gap-4">
        <button
          onClick={() => setIsRunning(true)}
          className="bg-green-500 text-black px-6 py-3 rounded-2xl text-lg font-bold shadow-lg"
        >
          Start
        </button>

        <button
          onClick={() => setIsRunning(false)}
          className="bg-yellow-500 text-black px-6 py-3 rounded-2xl text-lg font-bold shadow-lg"
        >
          Pause
        </button>

        <button
          onClick={() => {
            setIsRunning(false)
            setCurrentIndex(0)
            setTimeLeft(workout[0].duration)
          }}
          className="bg-red-500 text-black px-6 py-3 rounded-2xl text-lg font-bold shadow-lg"
        >
          Reset
        </button>
      </div>
    </div>
  )
}