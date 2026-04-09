/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  BookOpen, 
  PenTool, 
  Timer, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  EyeOff,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  FileText,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';

import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

interface StudyConcept {
  id: string;
  concept: string;
  definition: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('input');
  const [rawInput, setRawInput] = useState('');
  const [studyData, setStudyData] = useState<StudyConcept[]>([]);
  const [visibleAnswers, setVisibleAnswers] = useState<Record<string, boolean>>({});
  
  // Blurting State
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [blurtText, setBlurtText] = useState('');
  const [blurtResults, setBlurtResults] = useState<{
    missing: string[];
    score: number;
    original: string;
  } | null>(null);

  // Timer State
  const [timeLeft, setTimeLeft] = useState(1500); // 25 minutes
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Note Processing
  const processNotes = () => {
    if (!rawInput.trim()) return;
    
    const lines = rawInput.split('\n').filter(l => l.trim() !== "");
    const newStudyData: StudyConcept[] = [];

    lines.forEach((line, index) => {
      if (line.includes(':')) {
        const [concept, ...defParts] = line.split(':');
        const definition = defParts.join(':').trim();
        if (concept.trim() && definition) {
          newStudyData.push({
            id: `concept-${Date.now()}-${index}`,
            concept: concept.trim(),
            definition: definition
          });
        }
      }
    });

    if (newStudyData.length > 0) {
      setStudyData(newStudyData);
      setActiveTab('learn');
      // Reset blurting state
      setSelectedTopicId(newStudyData[0].id);
      setBlurtText('');
      setBlurtResults(null);
      toast.success(`Processed ${newStudyData.length} concepts!`, {
        description: "Your study plan is ready."
      });
    } else {
      toast.error("No concepts found", {
        description: "Make sure to use the 'Concept: Definition' format."
      });
    }
  };

  const loadSampleData = () => {
    const sample = `Parietal Lobe: Involved in somatosensory processing and spatial awareness. Damage can lead to hemispatial neglect.
Cranial Nerve I (Olfactory): Responsible for the sense of smell.
Cranial Nerve II (Optic): Transmits visual information from the retina to the brain.
Hemispatial Neglect: A neuropsychological condition where patients fail to attend to one side of space, usually the left side following right parietal damage.
Anosognosia: A condition in which a person with a disability seems unaware of its existence.
Broca's Area: Region in the frontal lobe linked to speech production.`;
    setRawInput(sample);
  };

  // Active Recall Toggles
  const toggleAnswer = (id: string) => {
    setVisibleAnswers(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Blurting Logic
  const checkBlurt = () => {
    const original = studyData.find(i => i.id === selectedTopicId);
    if (!original || !blurtText.trim()) return;

    const userWords = blurtText.toLowerCase().split(/\W+/).filter(w => w.length > 3);
    const originalWords = original.definition.toLowerCase().split(/\W+/).filter(w => w.length > 3);
    
    // Simple keyword matching
    const keywords: string[] = Array.from(new Set(originalWords));
    const missing = keywords.filter((k: string) => !userWords.some((uw: string) => uw.includes(k) || k.includes(uw)));
    
    const score = Math.round(((keywords.length - missing.length) / keywords.length) * 100);

    setBlurtResults({
      missing,
      score,
      original: original.definition
    });
  };

  // Timer Logic
  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsTimerRunning(false);
      if (timerRef.current) clearInterval(timerRef.current);
      // Play a sound or notification here if in a real app
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, timeLeft]);

  const toggleTimer = () => setIsTimerRunning(!isTimerRunning);
  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimeLeft(1500);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <Brain className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">NeuroRecall</h1>
              <p className="text-[10px] font-medium uppercase tracking-widest text-slate-500">Clinical Study Portal</p>
            </div>
          </div>
          
          <div className="hidden md:block">
             <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Timer className="h-4 w-4 text-indigo-500" />
                  <span className="font-mono">{formatTime(timeLeft)}</span>
                </div>
                <Separator orientation="vertical" className="h-4" />
                <div className="flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-indigo-500" />
                  <span>{studyData.length} Concepts</span>
                </div>
             </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <div className="flex justify-center">
            <TabsList className="grid w-full max-w-md grid-cols-4 bg-slate-200/50 p-1">
              <TabsTrigger value="input" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Plus className="mr-2 h-4 w-4" />
                Input
              </TabsTrigger>
              <TabsTrigger value="learn" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <BookOpen className="mr-2 h-4 w-4" />
                Learn
              </TabsTrigger>
              <TabsTrigger value="test" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <PenTool className="mr-2 h-4 w-4" />
                Blurt
              </TabsTrigger>
              <TabsTrigger value="focus" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Timer className="mr-2 h-4 w-4" />
                Focus
              </TabsTrigger>
            </TabsList>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TabsContent value="input" className="mt-0">
                <Card className="border-none shadow-xl shadow-slate-200/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-indigo-600" />
                      Import Clinical Notes
                    </CardTitle>
                    <CardDescription>
                      Paste your lecture summaries or textbook snippets. Use the format "Concept: Definition" for best results.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="notes">Lecture Notes</Label>
                      <Textarea
                        id="notes"
                        placeholder="Example: Parietal Lobe: Involved in somatosensory processing..."
                        className="min-h-[300px] resize-none border-slate-200 bg-slate-50/50 focus:bg-white"
                        value={rawInput}
                        onChange={(e) => setRawInput(e.target.value)}
                      />
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between border-t bg-slate-50/50 p-6">
                    <Button variant="ghost" onClick={loadSampleData} className="text-slate-500">
                      <Sparkles className="mr-2 h-4 w-4" />
                      Load Sample Data
                    </Button>
                    <Button onClick={processNotes} className="bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100">
                      Generate Study Plan
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>

              <TabsContent value="learn" className="mt-0">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight">Active Recall</h2>
                      <p className="text-slate-500">Test your knowledge by toggling the answers.</p>
                    </div>
                    {studyData.length > 0 && (
                      <Button variant="outline" size="sm" onClick={() => setVisibleAnswers({})}>
                        Hide All Answers
                      </Button>
                    )}
                  </div>

                  {studyData.length === 0 ? (
                    <Card className="border-dashed bg-slate-50/50 py-12 text-center">
                      <CardContent className="flex flex-col items-center gap-4">
                        <div className="rounded-full bg-slate-100 p-4">
                          <AlertCircle className="h-8 w-8 text-slate-400" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-medium text-slate-600">No concepts found</p>
                          <p className="text-sm text-slate-400">Go to the Input tab to add your study material.</p>
                        </div>
                        <Button variant="outline" onClick={() => setActiveTab('input')}>
                          Go to Input
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-4">
                      {studyData.map((item) => (
                        <Card key={item.id} className="overflow-hidden border-none shadow-md transition-all hover:shadow-lg">
                          <div className="flex h-full">
                            <div className="w-2 bg-indigo-500" />
                            <div className="flex-1 p-6">
                              <div className="flex items-start justify-between gap-4">
                                <div className="space-y-1">
                                  <h3 className="text-lg font-bold text-slate-800">{item.concept}</h3>
                                  <AnimatePresence>
                                    {visibleAnswers[item.id] ? (
                                      <motion.p
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="mt-2 text-slate-600 leading-relaxed"
                                      >
                                        {item.definition}
                                      </motion.p>
                                    ) : (
                                      <div className="mt-2 h-6 w-full animate-pulse rounded bg-slate-100" />
                                    )}
                                  </AnimatePresence>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => toggleAnswer(item.id)}
                                  className={visibleAnswers[item.id] ? "text-indigo-600" : "text-slate-400"}
                                >
                                  {visibleAnswers[item.id] ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="test" className="mt-0">
                <Card className="border-none shadow-xl shadow-slate-200/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-indigo-600" />
                      The Blurting Module
                    </CardTitle>
                    <CardDescription>
                      Select a topic, type everything you remember, and we'll check for missing keywords.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {studyData.length === 0 ? (
                      <div className="py-8 text-center">
                        <p className="text-slate-500">Please add notes in the Input tab first.</p>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-2">
                          <Label>Select Topic</Label>
                          <Select value={selectedTopicId} onValueChange={setSelectedTopicId}>
                            <SelectTrigger className="bg-slate-50">
                              <SelectValue placeholder="Choose a concept" />
                            </SelectTrigger>
                            <SelectContent>
                              {studyData.map((item) => (
                                <SelectItem key={item.id} value={item.id}>
                                  {item.concept}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label>Your Recall</Label>
                          <Textarea
                            placeholder="Start typing everything you know about this topic..."
                            className="min-h-[200px] resize-none bg-slate-50 focus:bg-white"
                            value={blurtText}
                            onChange={(e) => setBlurtText(e.target.value)}
                          />
                        </div>

                        <Button onClick={checkBlurt} className="w-full bg-indigo-600 hover:bg-indigo-700">
                          Compare & Check Missing Points
                        </Button>

                        {blurtResults && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-4 rounded-xl border bg-slate-50/50 p-6"
                          >
                            <div className="flex items-center justify-between">
                              <h3 className="font-bold text-slate-800">Recall Analysis</h3>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-slate-500">Recall Score:</span>
                                <span className={`text-lg font-bold ${blurtResults.score > 70 ? 'text-green-600' : 'text-amber-600'}`}>
                                  {blurtResults.score}%
                                </span>
                              </div>
                            </div>
                            
                            <Progress value={blurtResults.score} className="h-2" />

                            <div className="space-y-2">
                              <p className="text-sm font-semibold text-slate-700">Missing potential keywords:</p>
                              <div className="flex flex-wrap gap-2">
                                {blurtResults.missing.length > 0 ? (
                                  blurtResults.missing.map((word, i) => (
                                    <span key={i} className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                                      {word}
                                    </span>
                                  ))
                                ) : (
                                  <span className="flex items-center gap-1 text-xs font-medium text-green-600">
                                    <CheckCircle2 className="h-3 w-3" />
                                    None! Perfect recall of keywords.
                                  </span>
                                )}
                              </div>
                            </div>

                            <Separator />

                            <div className="grid gap-4 md:grid-cols-2">
                              <div className="space-y-1">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Your Version</p>
                                <p className="text-sm text-slate-600 italic">"{blurtText}"</p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Reference Definition</p>
                                <p className="text-sm text-slate-600">"{blurtResults.original}"</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="focus" className="mt-0">
                <Card className="border-none shadow-xl shadow-slate-200/50">
                  <CardHeader className="text-center">
                    <CardTitle>Focus Session</CardTitle>
                    <CardDescription>Use the Pomodoro technique to maintain deep focus.</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <div className="relative flex h-64 w-64 items-center justify-center">
                      {/* Progress Ring */}
                      <svg className="absolute h-full w-full -rotate-90 transform">
                        <circle
                          cx="128"
                          cy="128"
                          r="120"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="transparent"
                          className="text-slate-100"
                        />
                        <motion.circle
                          cx="128"
                          cy="128"
                          r="120"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="transparent"
                          strokeDasharray="753.98"
                          initial={{ strokeDashoffset: 753.98 }}
                          animate={{ strokeDashoffset: 753.98 * (timeLeft / 1500) }}
                          transition={{ duration: 1, ease: "linear" }}
                          className="text-indigo-600"
                        />
                      </svg>
                      
                      <div className="text-center">
                        <span className="font-mono text-6xl font-bold tracking-tighter text-slate-800">
                          {formatTime(timeLeft)}
                        </span>
                        <p className="mt-1 text-sm font-medium text-slate-400 uppercase tracking-widest">
                          {isTimerRunning ? 'Focusing' : 'Paused'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-12 flex items-center gap-4">
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={resetTimer}
                        className="h-14 w-14 rounded-full border-slate-200 text-slate-600 hover:bg-slate-50"
                      >
                        <RotateCcw className="h-6 w-6" />
                      </Button>
                      <Button
                        size="lg"
                        onClick={toggleTimer}
                        className={`h-20 w-20 rounded-full shadow-xl transition-all active:scale-95 ${
                          isTimerRunning 
                            ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-100' 
                            : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'
                        }`}
                      >
                        {isTimerRunning ? (
                          <Pause className="h-8 w-8 fill-current" />
                        ) : (
                          <Play className="h-8 w-8 fill-current ml-1" />
                        )}
                      </Button>
                      <div className="h-14 w-14" /> {/* Spacer for balance */}
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-center border-t bg-slate-50/50 p-6">
                    <p className="text-xs text-slate-400">
                      Standard Pomodoro: 25m Focus / 5m Break
                    </p>
                  </CardFooter>
                </Card>
              </TabsContent>
            </motion.div>
          </AnimatePresence>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t bg-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 opacity-40 grayscale transition-all hover:opacity-100 hover:grayscale-0">
            <Brain className="h-5 w-5 text-indigo-600" />
            <span className="text-sm font-bold tracking-tight">NeuroRecall</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Designed for high-stakes clinical study.
          </p>
        </div>
      </footer>
      <Toaster position="top-center" />
    </div>
  );
}
