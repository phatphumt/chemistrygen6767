import { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import remarkGfm from 'remark-gfm'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import { motion, AnimatePresence } from 'framer-motion'
import { Atom, ChevronDown, ChevronUp, Eye, EyeOff, Moon, RefreshCw, Settings, RotateCcw, Sun, Zap, FlaskConical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const TOPICS = [
  { value: 'atomic-structure', label: 'Atomic Structure' },
  { value: 'periodic-table', label: 'Periodic Table & Periodic Properties' },
  { value: 'chemical-bonding', label: 'Chemical Bonding' },
  { value: 'stoichiometry', label: 'Stoichiometry & Mole Concept' },
  { value: 'gases', label: 'Gas Laws & Kinetic Theory' },
  { value: 'thermochemistry', label: 'Thermochemistry' },
  { value: 'chemical-equilibrium', label: 'Chemical Equilibrium' },
  { value: 'acids-bases', label: 'Acids & Bases' },
  { value: 'electrochemistry', label: 'Electrochemistry' },
  { value: 'reaction-kinetics', label: 'Reaction Kinetics' },
  { value: 'organic-chemistry', label: 'Organic Chemistry' },
  { value: 'nuclear-chemistry', label: 'Nuclear Chemistry' },
  { value: 'solutions', label: 'Solutions & Colligative Properties' },
]

const DIFFICULTIES = [
  { value: 'easy', label: 'Easy', color: 'bg-green-100 text-green-800 border-green-300 hover:bg-green-200' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800 border-yellow-300 hover:bg-yellow-200' },
  { value: 'hard', label: 'Hard', color: 'bg-orange-100 text-orange-800 border-orange-300 hover:bg-orange-200' },
  { value: 'olympiad', label: 'Olympiad', color: 'bg-purple-100 text-purple-800 border-purple-300 hover:bg-purple-200' },
]

const DIFFICULTY_BADGE: Record<string, string> = {
  easy: 'bg-green-100 text-green-800 border border-green-300',
  medium: 'bg-yellow-100 text-yellow-800 border border-yellow-300',
  hard: 'bg-orange-100 text-orange-800 border border-orange-300',
  olympiad: 'bg-purple-100 text-purple-800 border border-purple-300',
}

const FUN_FACTS = [
  { emoji: '⚗️', text: 'A teaspoon of neutron star material would weigh about 10 million tons on Earth.' },
  { emoji: '💧', text: 'Water is one of the only substances that expands when it freezes — most things shrink!' },
  { emoji: '🌟', text: 'Every atom in your body was forged inside a dying star billions of years ago.' },
  { emoji: '🧪', text: 'There are more possible arrangements of a deck of cards than atoms on Earth.' },
  { emoji: '🔥', text: 'Hot water can freeze faster than cold water — this is called the Mpemba effect.' },
  { emoji: '💎', text: 'Diamonds and graphite are both made of pure carbon, just arranged differently.' },
  { emoji: '🫧', text: 'A glass of water contains more atoms than there are glasses of water in all the oceans.' },
  { emoji: '🧲', text: "Gallium melts in your hand at 29.8°C — just above room temperature!" },
  { emoji: '☢️', text: 'Bananas are slightly radioactive due to the potassium-40 they contain.' },
  { emoji: '🌊', text: 'Ocean water contains gold — about 20 million tons of it, but extremely dilute.' },
  { emoji: '😅', text: "Why did the chemistry teacher break up with the physics teacher? Too much chemistry, not enough reaction." },
  { emoji: '🤓', text: 'A chemist walks into a bar and orders H2O. His friend says "I\'ll have H2O too." The friend died.' },
  { emoji: '😂', text: 'What do you call a tooth in a glass of water? A one molar solution!' },
  { emoji: '🥴', text: 'Why did the noble gas cry? Because all his friends argon.' },
  { emoji: '😄', text: 'Chemistry joke: NaBrO — Sodium Bromide. Get it? "Na, bro."' },
]

const DEFAULT_SYSTEM_PROMPT = `You are an expert chemistry teacher specializing in the Thai IPST (Institute for the Promotion of Science and Technology) curriculum for Mathayom 4–6 (grades 10–12).

Generate a single chemistry practice problem based on the topic and difficulty specified by the user. Format your response EXACTLY as follows:

1. Write the problem statement first (including any given data, diagrams described in text, or context needed).
2. Then write the literal separator line: ---SOLUTION_SEPARATOR---
3. Then write a complete, step-by-step solution with explanations suitable for the difficulty level.

FORMATTING RULES — follow these strictly, no exceptions:
- Only response in format given, no other texts
- Use **Markdown** throughout: bold (**text**), bullet lists (- item), numbered lists (1. step), and headers (### Step N) in the solution.
- Use **LaTeX** for ALL mathematical expressions, chemical formulas, and equations — never write bare math as plain text.
  - Inline math: wrap with single dollar signs, e.g. $n = \\frac{m}{M}$, $\\text{H}_2\\text{O}$, $K_a = 1.8 \\times 10^{-5}$
  - Display (block) math: wrap with double dollar signs on their own line, e.g.:
    $$PV = nRT$$
  - Chemical equations must use LaTeX: $\\text{2H}_2 + \\text{O}_2 \\rightarrow \\text{2H}_2\\text{O}$
  - Subscripts in formulas: $\\text{H}_2\\text{SO}_4$, $\\text{Ca}^{2+}$
  - Units: $\\text{mol}$, $\\text{L}$, $\\text{g/mol}$, $\\text{kJ/mol}$
- In the solution, label each step with a bold header, e.g. **Step 1: Identify given data**
- Do NOT use plain text for any chemical formula or equation — always LaTeX.
- Do NOT include any preamble before the problem or any closing remarks after the solution.

Difficulty guidelines:
- **Easy**: straightforward single-concept problems, direct formula application.
- **Medium**: multi-step problems requiring 2–3 concepts.
- **Hard**: complex problems with multiple concepts, possible trick components.
- **Olympiad**: competition-style problems requiring deep insight, creative approaches, and rigorous reasoning.

Always include units and significant figures where appropriate.`

interface Problem {
  statement: string
  solution: string
  topic: string
  difficulty: string
}

function LoadingDots() {
  return (
    <span className="inline-flex gap-1 items-center">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-current"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </span>
  )
}

export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('maxplus-api-key') ?? '')
  const [topic, setTopic] = useState(TOPICS[0].value)
  const [difficulty, setDifficulty] = useState('medium')
  const [systemPrompt, setSystemPrompt] = useState(() => localStorage.getItem('system-prompt') ?? DEFAULT_SYSTEM_PROMPT)
  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem('dark-mode')
    if (stored !== null) return stored === 'true'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  const [problem, setProblem] = useState<Problem | null>(null)
  const [loading, setLoading] = useState(false)
  const [funFactIndex, setFunFactIndex] = useState(0)
  const [showSolution, setShowSolution] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showSystemPrompt, setShowSystemPrompt] = useState(false)
  const [error, setError] = useState('')

  const abortRef = useRef<AbortController | null>(null)

  function saveApiKey(value: string) {
    setApiKey(value)
    localStorage.setItem('maxplus-api-key', value)
  }

  function saveSystemPrompt(value: string) {
    setSystemPrompt(value)
    localStorage.setItem('system-prompt', value)
  }

  function resetSystemPrompt() {
    saveSystemPrompt(DEFAULT_SYSTEM_PROMPT)
  }

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem('dark-mode', String(darkMode))
  }, [darkMode])

  useEffect(() => {
    if (!loading) return
    setFunFactIndex(Math.floor(Math.random() * FUN_FACTS.length))
    const interval = setInterval(() => {
      setFunFactIndex((i) => (i + 1) % FUN_FACTS.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [loading])

  function reset() {
    abortRef.current?.abort()
    setProblem(null)
    setShowSolution(false)
    setError('')
    setLoading(false)
  }

  async function generate() {
    if (!apiKey.trim()) {
      setError('Please enter your MaxPlus API key in settings.')
      setShowSettings(true)
      return
    }

    reset()
    setLoading(true)

    const controller = new AbortController()
    abortRef.current = controller

    const topicLabel = TOPICS.find((t) => t.value === topic)?.label ?? topic
    const diffLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1)

    try {
      const response = await fetch('/api/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 2048,
          stream: false,
          system: systemPrompt,
          messages: [
            {
              role: 'user',
              content: `Generate a ${diffLabel} difficulty chemistry problem on the topic: ${topicLabel}`,
            },
          ],
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(`API error ${response.status}: ${text}`)
      }

      const json = await response.json()
      const fullText: string = json.content?.[0]?.text ?? ''
      const sepIdx = fullText.indexOf('---SOLUTION_SEPARATOR---')
      if (sepIdx === -1) {
        setProblem({ statement: fullText.trim(), solution: '', topic: topicLabel, difficulty })
      } else {
        setProblem({
          statement: fullText.slice(0, sepIdx).trim(),
          solution: fullText.slice(sepIdx + '---SOLUTION_SEPARATOR---'.length).trim(),
          topic: topicLabel,
          difficulty,
        })
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Atom className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Chemistry Problem Generator</h1>
              <p className="text-xs text-muted-foreground">IPST M4–M6 Curriculum</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={() => setDarkMode((v) => !v)}>
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setShowSettings((v) => !v)}>
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="api-key">MaxPlus API Key</Label>
                    <Input
                      id="api-key"
                      type="password"
                      placeholder="ccsk-..."
                      value={apiKey}
                      onChange={(e) => saveApiKey(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => setShowSystemPrompt((v) => !v)}
                      className="flex items-center gap-1.5 text-sm font-medium text-foreground"
                    >
                      {showSystemPrompt ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      System Prompt
                    </button>

                    <AnimatePresence>
                      {showSystemPrompt && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.15 }}
                          className="overflow-hidden space-y-2"
                        >
                          <Textarea
                            value={systemPrompt}
                            onChange={(e) => saveSystemPrompt(e.target.value)}
                            className="min-h-[200px] text-xs font-mono"
                          />
                          <Button variant="outline" size="sm" onClick={resetSystemPrompt} className="gap-1.5">
                            <RotateCcw className="w-3.5 h-3.5" />
                            Reset to Default
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Controls */}
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-1.5">
              <Label>Topic</Label>
              <Select value={topic} onValueChange={setTopic}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TOPICS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Difficulty</Label>
              <div className="flex flex-wrap gap-2">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setDifficulty(d.value)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${d.color} ${
                      difficulty === d.value ? 'ring-2 ring-offset-1 ring-current' : ''
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <Button onClick={generate} disabled={loading} className="flex-1 gap-2">
                {loading ? <FlaskConical className="w-4 h-4 animate-bounce" /> : <Zap className="w-4 h-4" />}
                {loading ? 'Generating…' : 'Generate Problem'}
              </Button>
              {(loading || problem) && (
                <Button variant="outline" size="icon" onClick={reset}>
                  <RefreshCw className="w-4 h-4" />
                </Button>
              )}
            </div>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm text-destructive"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Fun facts loading card */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="pt-6 pb-5">
                  <div className="flex items-center gap-2 mb-4 text-sm font-medium text-primary">
                    <FlaskConical className="w-4 h-4 animate-bounce" />
                    <LoadingDots /> Cooking up your problem…
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={funFactIndex}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.35 }}
                      className="flex gap-3 items-start"
                    >
                      <span className="text-2xl leading-none mt-0.5">{FUN_FACTS[funFactIndex].emoji}</span>
                      <p className="text-sm text-muted-foreground leading-relaxed">{FUN_FACTS[funFactIndex].text}</p>
                    </motion.div>
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Problem card */}
        <AnimatePresence>
          {problem && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <CardTitle className="text-base">{problem.topic}</CardTitle>
                      <CardDescription className="text-xs">Practice Problem</CardDescription>
                    </div>
                    <Badge className={DIFFICULTY_BADGE[problem.difficulty]}>
                      {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  {/* Problem statement */}
                  <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest mb-3">Problem</p>
                    <div className="prose prose-sm dark:prose-invert max-w-none
                      prose-p:leading-relaxed prose-p:my-2
                      prose-headings:font-semibold prose-headings:mt-4 prose-headings:mb-2
                      prose-ul:my-2 prose-ol:my-2
                      prose-li:my-0.5
                      prose-table:text-sm
                      prose-th:bg-muted prose-th:px-3 prose-th:py-2
                      prose-td:px-3 prose-td:py-2">
                      <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>{problem.statement}</ReactMarkdown>
                    </div>
                  </div>

                  {problem.solution && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowSolution((v) => !v)}
                        className="gap-2 w-full justify-center"
                      >
                        {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {showSolution ? 'Hide Solution' : 'Reveal Solution'}
                      </Button>

                      <AnimatePresence>
                        {showSolution && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                              <p className="text-[11px] font-semibold text-primary uppercase tracking-widest mb-3">Solution</p>
                              <div className="prose prose-sm dark:prose-invert max-w-none
                                prose-p:leading-relaxed prose-p:my-2
                                prose-headings:font-semibold prose-headings:text-foreground prose-headings:mt-5 prose-headings:mb-2
                                prose-strong:text-foreground
                                prose-ul:my-2 prose-ol:my-2
                                prose-li:my-1
                                prose-table:text-sm
                                prose-th:bg-primary/10 prose-th:px-3 prose-th:py-2
                                prose-td:px-3 prose-td:py-2
                                prose-hr:border-border">
                                <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>{problem.solution}</ReactMarkdown>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
