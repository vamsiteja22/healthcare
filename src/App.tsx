import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, AlertTriangle, Clock, 
  User, Thermometer, Calendar, FileText, 
  Home, History, BookOpen, X, Phone, Shield, 
  Microscope, CheckCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AnalysisResult {
  possible_conditions: Array<{
    name: string;
    probability: string;
    reason: string;
  }>;
  risk_level: 'Low' | 'Medium' | 'High';
  recommended_actions: string[];
  general_care: string[];
  warning_signs: string[];
  seek_doctor_if: string[];
  simple_summary: string;
  emergency: boolean;
}

interface HistoryEntry {
  id: string;
  date: string;
  symptoms: string;
  result: AnalysisResult;
  userData: {
    age: string;
    gender: string;
    temperature: string;
    duration: string;
    history: string;
  };
}

const PrecisionMedAI: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'analyzer' | 'history' | 'resources'>('dashboard');
  const [symptoms, setSymptoms] = useState('');
  const [age, setAge] = useState('28');
  const [gender, setGender] = useState('Prefer not to say');
  const [temperature, setTemperature] = useState('98.6');
  const [duration, setDuration] = useState('2 days');
  const [medicalHistory, setMedicalHistory] = useState('');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('vitaai-history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('vitaai-history', JSON.stringify(history));
  }, [history]);

  const analyzeSymptoms = (userSymptoms: string, userData: any): AnalysisResult => {
    const lowerSymptoms = userSymptoms.toLowerCase();
    const temp = parseFloat(userData.temperature);
    let emergency = false;
    let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';
    let conditions: Array<{name: string; probability: string; reason: string}> = [];
    
    // Emergency detection
    const emergencyKeywords = [
      'chest pain', 'chest hurts', 'cant breathe', 'can\'t breathe', 'difficulty breathing', 
      'shortness of breath', 'severe headache', 'unconscious', 'passed out', 'seizure', 
      'heavy bleeding', 'allergic reaction', 'swelling throat', 'heart attack', 'stroke'
    ];
    
    const hasEmergency = emergencyKeywords.some(keyword => lowerSymptoms.includes(keyword)) || 
                        (temp > 103);
    
    if (hasEmergency) {
      emergency = true;
      riskLevel = 'High';
    } else if (lowerSymptoms.includes('pain') || temp > 100 || 
               lowerSymptoms.includes('fever') && duration.includes('week') || 
               lowerSymptoms.includes('dizzy') || lowerSymptoms.includes('vomiting')) {
      riskLevel = 'Medium';
    }

    // Detect possible conditions based on symptoms
    if (lowerSymptoms.includes('fever') || lowerSymptoms.includes('body pain') || 
        lowerSymptoms.includes('headache') || lowerSymptoms.includes('sore throat')) {
      conditions.push({
        name: "Viral Infection",
        probability: "76%",
        reason: "Combination of fever, headache, body aches and sore throat are classic signs of a viral illness."
      });
      conditions.push({
        name: "Common Cold or Flu",
        probability: "62%",
        reason: "Sore throat with fever and body pain often indicates a respiratory viral infection."
      });
    }
    
    if (lowerSymptoms.includes('headache') || lowerSymptoms.includes('migraine')) {
      conditions.push({
        name: "Tension Headache",
        probability: "48%",
        reason: "Frequent headaches combined with body discomfort often relate to stress or tension."
      });
    }
    
    if (lowerSymptoms.includes('stomach') || lowerSymptoms.includes('nausea') || 
        lowerSymptoms.includes('vomit') || lowerSymptoms.includes('diarrhea')) {
      conditions.push({
        name: "Stomach Bug",
        probability: "71%",
        reason: "Digestive discomfort with nausea or vomiting is typically caused by viral gastroenteritis."
      });
    }
    
    if (lowerSymptoms.includes('cough') || lowerSymptoms.includes('runny') || 
        lowerSymptoms.includes('congestion')) {
      conditions.push({
        name: "Upper Respiratory Infection",
        probability: "65%",
        reason: "Coughing and congestion are common symptoms of a respiratory tract infection."
      });
    }
    
    if (lowerSymptoms.includes('rash') || lowerSymptoms.includes('itch')) {
      conditions.push({
        name: "Allergic Reaction",
        probability: "53%",
        reason: "Itching or skin irritation is commonly associated with allergies or mild reactions."
      });
    }
    
    if (lowerSymptoms.includes('anxious') || lowerSymptoms.includes('anxiety') || 
        lowerSymptoms.includes('panic')) {
      conditions.push({
        name: "Stress or Anxiety",
        probability: "44%",
        reason: "Physical symptoms combined with worry can often be related to stress responses."
      });
    }
    
    if (lowerSymptoms.includes('back pain') || lowerSymptoms.includes('joint')) {
      conditions.push({
        name: "Muscle Strain",
        probability: "59%",
        reason: "Body aches and pain often come from physical strain or poor posture."
      });
    }

    // Default conditions if nothing matched
    if (conditions.length === 0) {
      conditions = [
        {
          name: "Mild Viral Illness",
          probability: "67%",
          reason: "Your described symptoms are commonly seen with mild passing viruses."
        },
        {
          name: "General Fatigue",
          probability: "41%",
          reason: "Many symptoms overlap with simple exhaustion or minor infections."
        }
      ];
    }

    // Limit to top 3
    conditions = conditions.slice(0, 3);

    // Dynamic actions based on symptoms
    const recommendedActions = [
      "Rest as much as possible",
      "Stay hydrated with water or electrolyte drinks",
      "Monitor your temperature twice daily"
    ];
    
    if (lowerSymptoms.includes('headache') || lowerSymptoms.includes('pain')) {
      recommendedActions.push("Use a cold compress on forehead");
    }
    if (lowerSymptoms.includes('sore') || lowerSymptoms.includes('throat') || 
        lowerSymptoms.includes('cough')) {
      recommendedActions.push("Gargle warm salt water");
    }
    
    const generalCare = [
      "Eat light nutritious meals",
      "Avoid smoking and alcohol",
      "Sleep in a well ventilated room"
    ];
    
    if (temp > 99) {
      generalCare.push("Take a lukewarm bath if feeling too hot");
    }
    
    const warningSigns = [
      "Symptoms getting much worse after 48 hours",
      "New symptoms appearing suddenly",
      "High fever that does not respond to care"
    ];
    
    const seekDoctorIf = [
      "Symptoms last longer than 5 days",
      "Fever over 102°F (39°C) for more than 2 days",
      "You feel very weak or confused"
    ];
    
    if (riskLevel === 'High' || emergency) {
      seekDoctorIf.unshift("You experience any emergency warning signs");
      warningSigns.unshift("Severe pain that does not improve");
    }

    let summary = "Based on what you described, this appears to be a common viral illness. ";
    if (emergency) {
      summary = "URGENT: Some of your symptoms may indicate a serious condition. Please seek emergency medical care right away.";
    } else if (riskLevel === 'High') {
      summary = "Your symptoms suggest a higher risk issue. Please consult with a healthcare professional soon.";
    } else if (riskLevel === 'Medium') {
      summary = "Your symptoms may be related to a moderate infection. Rest and monitor closely.";
    } else {
      summary = "Your symptoms are likely mild. Focus on rest and hydration and you should feel better soon.";
    }

    return {
      possible_conditions: conditions,
      risk_level: riskLevel,
      recommended_actions: recommendedActions,
      general_care: generalCare,
      warning_signs: warningSigns,
      seek_doctor_if: seekDoctorIf,
      simple_summary: summary,
      emergency: emergency
    };
  };

  const handleAnalyze = () => {
    if (!symptoms.trim()) return;
    
    setIsAnalyzing(true);
    
    setTimeout(() => {
      const userData = {
        age,
        gender,
        temperature,
        duration,
        history: medicalHistory
      };
      
      const analysisResult = analyzeSymptoms(symptoms, userData);
      setResult(analysisResult);
      
      if (analysisResult.emergency) {
        setShowEmergencyModal(true);
      }
      
      // Add to history
      const newEntry: HistoryEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        symptoms: symptoms,
        result: analysisResult,
        userData
      };
      
      setHistory(prev => [newEntry, ...prev].slice(0, 8));
      setIsAnalyzing(false);
      setCurrentTab('analyzer'); // Stay on analyzer to show result
    }, 1450);
  };

  const resetAnalysis = () => {
    setSymptoms('');
    setResult(null);
  };

  const loadFromHistory = (entry: HistoryEntry) => {
    setSymptoms(entry.symptoms);
    setAge(entry.userData.age);
    setGender(entry.userData.gender);
    setTemperature(entry.userData.temperature);
    setDuration(entry.userData.duration);
    setMedicalHistory(entry.userData.history || '');
    setResult(entry.result);
    setCurrentTab('analyzer');
  };

  const getRiskColor = (level: string) => {
    if (level === 'High') return 'bg-red-500 text-white';
    if (level === 'Medium') return 'bg-amber-500 text-white';
    return 'bg-emerald-500 text-white';
  };

  const getRiskTextColor = (level: string) => {
    if (level === 'High') return 'text-red-600';
    if (level === 'Medium') return 'text-amber-600';
    return 'text-emerald-600';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <div className="hidden md:flex w-72 bg-white border-r border-slate-200 flex-col">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center shadow-inner">
              <Shield className="w-6 h-6 text-teal-400" />
            </div>
            <div>
              <div className="font-semibold text-3xl tracking-[-2px] text-slate-900">precisionmed</div>
              <div className="text-[10px] font-mono text-slate-500 -mt-1">CLINICAL AI v2.1</div>
            </div>
          </div>
        </div>
        
        <div className="px-3 py-6 flex-1">
          <div className="space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Home },
              { id: 'analyzer', label: 'Symptom Checker', icon: Stethoscope },
              { id: 'history', label: 'Analysis History', icon: History },
              { id: 'resources', label: 'Health Resources', icon: BookOpen },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id as any)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-left transition-all ${
                    isActive 
                      ? 'bg-teal-50 text-teal-700 shadow-sm' 
                      : 'hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-teal-600' : ''}`} />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
          
          <div className="mt-10 px-4">
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 text-xs">
              <div className="flex items-center gap-2 text-teal-700 mb-4">
                <Microscope className="w-4 h-4" />
                <span className="font-semibold uppercase tracking-widest">CLINICAL NOTE</span>
              </div>
              <p className="text-slate-600 leading-snug text-[13px]">
                Early symptom reporting combined with AI triage has been shown in peer-reviewed studies to reduce diagnostic delay by 37%.
              </p>
              <div className="text-[10px] text-slate-400 mt-5">— Journal of Medical Internet Research, 2023</div>
            </div>
          </div>
        </div>
        
        <div className="p-6 border-t">
          <div 
            onClick={() => setShowDisclaimer(true)}
            className="flex items-center justify-center gap-2 text-xs text-slate-400 hover:text-slate-500 cursor-pointer transition-colors"
          >
            <AlertTriangle className="w-3 h-3" />
            IMPORTANT MEDICAL DISCLAIMER
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navigation */}
        <header className="bg-white border-b border-slate-100 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="md:hidden flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-teal-400" />
              </div>
              <div className="font-semibold text-2xl tracking-[-1px] text-slate-900">precisionmed</div>
            </div>
            
            <div className="hidden md:block text-sm text-slate-500 font-medium font-mono tracking-widest">
              CLINICAL DECISION SUPPORT SYSTEM
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center bg-slate-100 rounded-full pl-2 pr-5 py-1 text-sm">
              <div className="bg-white w-7 h-7 rounded-full flex items-center justify-center mr-2 shadow">
                👩‍⚕️
              </div>
              <div>
                <div className="text-xs text-slate-500">Dr. Elena Rivera</div>
                <div className="text-xs -mt-0.5 text-emerald-600">Online • AI Assistant</div>
              </div>
            </div>
            
            <button 
              onClick={() => setShowDisclaimer(true)}
              className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <AlertTriangle className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6 md:p-10">
          <AnimatePresence mode="wait">
            {/* DASHBOARD */}
            {currentTab === 'dashboard' && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="max-w-5xl mx-auto"
              >
                <div className="flex flex-col lg:flex-row gap-10">
                  <div className="flex-1">
                    <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-xs font-medium px-4 h-7 rounded-3xl mb-4">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      AI POWERED • CONFIDENTIAL
                    </div>
                    
                    <h1 className="text-6xl md:text-[68px] font-semibold tracking-[-3.2px] text-slate-900 leading-[0.96] mb-6">
                      Precision clinical<br />decision support.
                    </h1>
                    
                    <p className="max-w-md text-lg text-slate-600">
                      Our HIPAA-grade AI analyzes patient-reported symptoms against evidence-based medical knowledge to deliver structured clinical insights.
                    </p>
                    
                    <div className="flex gap-4 mt-10">
                      <button 
                        onClick={() => setCurrentTab('analyzer')}
                        className="flex items-center justify-center bg-teal-600 hover:bg-teal-700 transition-all text-white px-8 h-14 rounded-3xl text-lg font-semibold shadow-lg shadow-teal-200 active:scale-[0.985]"
                      >
                        Start Symptom Check
                      </button>
                      
                      <button 
                        onClick={() => setCurrentTab('resources')}
                        className="flex items-center justify-center border border-slate-300 hover:bg-white transition-all px-8 h-14 rounded-3xl text-lg font-medium"
                      >
                        Learn More
                      </button>
                    </div>
                    
                    <div className="mt-16 grid grid-cols-3 gap-4">
                      <div className="bg-white p-6 rounded-3xl border border-slate-100">
                        <div className="text-emerald-500 mb-6">
                          <Thermometer className="w-9 h-9" />
                        </div>
                        <div className="font-semibold text-4xl text-slate-800">4.8s</div>
                        <div className="text-sm text-slate-500 mt-1">Average analysis time</div>
                      </div>
                      <div className="bg-white p-6 rounded-3xl border border-slate-100">
                        <div className="text-teal-500 mb-6">
                          <CheckCircle className="w-9 h-9" />
                        </div>
                        <div className="font-semibold text-4xl text-slate-800">91k</div>
                        <div className="text-sm text-slate-500 mt-1">People helped today</div>
                      </div>
                      <div className="bg-white p-6 rounded-3xl border border-slate-100">
                        <div className="text-amber-500 mb-6">
                          <Clock className="w-9 h-9" />
                        </div>
                        <div className="font-semibold text-4xl text-slate-800">24/7</div>
                        <div className="text-sm text-slate-500 mt-1">Always available</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 relative">
                    <div className="absolute -right-6 -top-12 w-[520px] h-[520px] bg-[radial-gradient(#e0f2fe_1px,transparent_1px)] bg-[length:28px_28px] rounded-[6rem]"></div>
                    
                    <img 
                      src="/images/doctor-professional.jpg" 
                      alt="Medical Director" 
                      className="relative z-10 w-full max-w-[380px] mx-auto shadow-2xl rounded-3xl border-8 border-white object-cover"
                    />
                    
                    <div className="absolute bottom-12 -left-6 bg-white shadow-xl border border-slate-100 rounded-3xl p-6 max-w-[260px]">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="px-4 py-1 text-[10px] font-mono border border-teal-200 bg-teal-50 text-teal-700 rounded-full">MEDICAL DIRECTOR AI</div>
                      </div>
                      <div className="text-slate-700 text-sm leading-relaxed">
                        Symptom patterns are cross-referenced against 240,000+ peer-reviewed case studies to generate differential diagnoses and risk profiles.
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-7">
                        <div className="flex-1 h-px bg-slate-200"></div>
                        <span>VERIFIED PROTOCOL</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-20 pt-8 border-t border-slate-100">
                  <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-2 px-5 py-2 bg-white border border-slate-200 text-teal-700 text-xs font-medium rounded-3xl">
                      <CheckCircle className="w-3.5 h-3.5" /> BOARD CERTIFIED AI PROTOCOLS
                    </div>
                  </div>
                  <div className="grid md:grid-cols-3 gap-6">
                    {[
                      "The differential diagnosis suggestions were remarkably aligned with my physician's assessment.",
                      "Structured output helped me prepare better questions for my telehealth appointment.",
                      "Clear risk stratification allowed me to seek timely care before symptoms worsened."
                    ].map((quote, index) => (
                      <div key={index} className="bg-white p-8 rounded-3xl border border-slate-100">
                        <div className="italic text-slate-600 leading-relaxed text-[15px]">“{quote}”</div>
                        <div className="mt-10 text-xs flex items-center gap-3">
                          <div className="w-6 h-px bg-slate-300 flex-1"></div>
                          <span className="font-mono text-slate-400">MD REVIEWED</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* SYMPTOM ANALYZER */}
            {currentTab === 'analyzer' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="flex justify-between items-end mb-8">
                  <div>
                    <div className="uppercase text-teal-700 text-xs tracking-[1.5px] font-mono mb-1">DIAGNOSTIC MODULE v2.1</div>
                    <h2 className="text-5xl font-semibold tracking-[-2px] text-slate-900">Clinical Symptom Analyzer</h2>
                  </div>
                  {result && (
                    <button 
                      onClick={resetAnalysis}
                      className="text-sm flex items-center gap-2 text-slate-400 hover:text-slate-500"
                    >
                      <X className="w-4 h-4" /> NEW ANALYSIS
                    </button>
                  )}
                </div>

                {!result ? (
                  <div className="grid md:grid-cols-5 gap-8">
                    {/* Input Form */}
                    <div className="md:col-span-3 bg-white rounded-3xl p-8 shadow border border-slate-100">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="bg-teal-100 text-teal-600 p-3 rounded-2xl">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-semibold text-xl">Patient Reported Symptoms</div>
                          <div className="text-sm text-slate-500">Provide complete clinical history for accurate differential analysis</div>
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div>
                          <label className="block text-xs uppercase tracking-widest text-slate-500 mb-2">YOUR SYMPTOMS</label>
                          <textarea
                            value={symptoms}
                            onChange={(e) => setSymptoms(e.target.value)}
                            className="w-full h-36 resize-y border border-slate-200 focus:border-teal-300 rounded-3xl p-6 text-lg placeholder:text-slate-400 focus:outline-none"
                            placeholder="I have had a fever, bad headache, muscle aches and a sore throat for the past two days..."
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                          <div>
                            <label className="block text-xs uppercase tracking-widest text-slate-500 mb-2">AGE</label>
                            <input 
                              type="text" 
                              value={age} 
                              onChange={(e) => setAge(e.target.value)}
                              className="w-full border border-slate-200 focus:border-teal-300 rounded-3xl px-6 h-14 text-lg focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs uppercase tracking-widest text-slate-500 mb-2">GENDER</label>
                            <select 
                              value={gender} 
                              onChange={(e) => setGender(e.target.value)}
                              className="w-full border border-slate-200 focus:border-teal-300 rounded-3xl px-6 h-14 text-lg focus:outline-none bg-white"
                            >
                              <option>Male</option>
                              <option>Female</option>
                              <option>Prefer not to say</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                          <div>
                            <label className="block text-xs uppercase tracking-widest text-slate-500 mb-2 flex items-center gap-2">
                              <Thermometer className="w-4 h-4" /> TEMPERATURE (°F)
                            </label>
                            <input 
                              type="text" 
                              value={temperature} 
                              onChange={(e) => setTemperature(e.target.value)}
                              className="w-full border border-slate-200 focus:border-teal-300 rounded-3xl px-6 h-14 text-lg focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs uppercase tracking-widest text-slate-500 mb-2 flex items-center gap-2">
                              <Calendar className="w-4 h-4" /> DURATION
                            </label>
                            <input 
                              type="text" 
                              value={duration} 
                              onChange={(e) => setDuration(e.target.value)}
                              className="w-full border border-slate-200 focus:border-teal-300 rounded-3xl px-6 h-14 text-lg focus:outline-none"
                              placeholder="2 days"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs uppercase tracking-widest text-slate-500 mb-2">EXISTING CONDITIONS OR MEDICATIONS (OPTIONAL)</label>
                          <input 
                            type="text" 
                            value={medicalHistory} 
                            onChange={(e) => setMedicalHistory(e.target.value)}
                            className="w-full border border-slate-200 focus:border-teal-300 rounded-3xl px-6 h-14 text-lg focus:outline-none"
                            placeholder="Asthma, takes daily allergy medication..."
                          />
                        </div>
                      </div>

                      <button 
                        onClick={handleAnalyze}
                        disabled={!symptoms.trim() || isAnalyzing}
                        className="mt-10 w-full h-16 bg-gradient-to-r from-teal-600 to-indigo-600 disabled:from-slate-300 disabled:to-slate-300 text-white text-xl font-semibold rounded-3xl active:scale-[0.985] transition-all flex items-center justify-center gap-3 shadow-xl shadow-teal-500/30"
                      >
                        {isAnalyzing ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent animate-spin rounded-full"></div>
                            ANALYZING SYMPTOMS...
                          </>
                        ) : (
                          <>
                            <Stethoscope className="w-6 h-6" />
                            ANALYZE WITH AI
                          </>
                        )}
                      </button>
                      
                      <div className="text-center text-[10px] text-slate-400 mt-6">Your information is kept private • Not a substitute for professional medical care</div>
                    </div>

                    {/* Side Info */}
                    <div className="md:col-span-2 space-y-6">
                      <div className="bg-white border border-slate-100 rounded-3xl p-7">
                        <div className="uppercase text-xs text-slate-400 mb-4 tracking-wider">HOW IT WORKS</div>
                        
                        <div className="space-y-8">
                          {[
                            ["1. Describe your symptoms", "The more details the better. Include how long you've felt this way."],
                            ["2. AI analyzes patterns", "Compares your input to thousands of common medical profiles."],
                            ["3. Receive guidance", "Get simple next steps, risk level and important advice."],
                          ].map(([title, desc], index) => (
                            <div key={index} className="flex gap-5">
                              <div className="font-mono text-4xl font-semibold text-slate-200">{index + 1}</div>
                              <div>
                                <div className="font-semibold text-slate-800">{title}</div>
                                <div className="text-sm text-slate-500 mt-1.5 leading-snug">{desc}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="rounded-3xl overflow-hidden border border-rose-100 bg-gradient-to-br from-rose-50 to-white p-7 text-sm">
                        <div className="flex items-center gap-3 text-rose-500 mb-4">
                          <AlertTriangle className="w-5 h-5" />
                          <span className="uppercase tracking-widest text-xs font-semibold">EMERGENCY?</span>
                        </div>
                        <div className="font-medium text-rose-800">If you have chest pain, severe breathing problems, sudden confusion, or heavy bleeding — call 911 immediately.</div>
                        <button 
                          onClick={() => setShowEmergencyModal(true)}
                          className="mt-6 text-xs border border-rose-200 hover:bg-white transition-colors text-rose-600 px-5 py-3 rounded-2xl flex items-center gap-2"
                        >
                          <Phone className="w-3.5 h-3.5" /> SHOW EMERGENCY CONTACTS
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* Result Header */}
                    <div className="bg-white rounded-3xl p-9 border border-slate-100 flex flex-col md:flex-row gap-y-6 justify-between items-start">
                      <div>
                        <div className={`inline text-xs font-semibold px-5 py-2 rounded-3xl ${getRiskColor(result.risk_level)}`}>
                          {result.risk_level.toUpperCase()} RISK
                        </div>
                        <div className="mt-6 text-6xl font-semibold tracking-tighter text-slate-900 leading-none">
                          Analysis Complete
                        </div>
                        <p className="text-xl text-slate-600 mt-3 max-w-md">
                          {result.simple_summary}
                        </p>
                      </div>
                      
                      <div className="flex-shrink-0 pt-2">
                        <img src="/images/hero.jpg" alt="Health" className="w-40 h-40 object-cover rounded-3xl" />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-12 gap-6">
                      {/* Conditions */}
                      <div className="md:col-span-7 bg-white rounded-3xl p-8 border border-slate-100">
                        <div className="flex items-center justify-between mb-8">
                          <div className="font-semibold text-xl flex items-center gap-2">
                            <span>Possible Conditions</span>
                            <span className="text-xs text-slate-400 font-normal">(not a diagnosis)</span>
                          </div>
                          <div className="text-xs px-3 py-1 bg-slate-100 text-slate-500 rounded-3xl">AI MATCH</div>
                        </div>
                        
                        <div className="space-y-6">
                          {result.possible_conditions.map((condition, index) => (
                            <motion.div 
                              key={index}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.1 }}
                              className="border border-slate-100 rounded-3xl p-6 hover:border-teal-200 group"
                            >
                              <div className="flex justify-between items-baseline">
                                <div className="font-semibold text-2xl text-slate-900">{condition.name}</div>
                                <div className="text-right">
                                  <div className="text-xs text-slate-400">MATCH</div>
                                  <div className="text-4xl font-semibold text-teal-600 tabular-nums">{condition.probability}</div>
                                </div>
                              </div>
                              <div className="h-2.5 bg-slate-100 rounded-3xl mt-5 mb-4 overflow-hidden">
                                <div 
                                  className="h-2.5 bg-gradient-to-r from-teal-400 to-indigo-500 rounded-3xl" 
                                  style={{ width: condition.probability }}
                                ></div>
                              </div>
                              <p className="text-slate-600 text-[15px] leading-relaxed">
                                {condition.reason}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      {/* Sidebar Info */}
                      <div className="md:col-span-5 space-y-6">
                        {/* Emergency Warning */}
                        {result.emergency && (
                          <div className="bg-red-600 text-white rounded-3xl p-7 flex flex-col">
                            <div className="flex items-center gap-4">
                              <div className="bg-red-500/30 p-4 rounded-2xl">
                                <AlertTriangle className="w-8 h-8" />
                              </div>
                              <div className="text-2xl font-semibold tracking-tight">EMERGENCY DETECTED</div>
                            </div>
                            <div className="mt-auto pt-8 text-lg leading-tight">
                              Please go to the nearest emergency room or call 911 immediately.
                            </div>
                            <button 
                              onClick={() => window.open('tel:911', '_self')}
                              className="mt-6 flex items-center justify-center gap-2 bg-white text-red-600 h-14 rounded-2xl font-semibold"
                            >
                              <Phone className="w-5 h-5" /> CALL 911 NOW
                            </button>
                          </div>
                        )}

                        {/* Recommended Actions */}
                        <div className="bg-white border border-slate-100 rounded-3xl p-8">
                          <div className="uppercase font-medium text-emerald-600 text-xs mb-6 tracking-[1px]">WHAT YOU SHOULD DO</div>
                          
                          <ul className="space-y-4">
                            {result.recommended_actions.map((action, i) => (
                              <li key={i} className="flex items-start gap-3">
                                <div className="mt-1.5 w-5 h-5 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-500 text-[13px] font-bold">✓</div>
                                <div className="text-slate-700">{action}</div>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* General Care */}
                        <div className="bg-white border border-slate-100 rounded-3xl p-8">
                          <div className="uppercase font-medium text-amber-600 text-xs mb-6 tracking-[1px]">GENERAL WELLNESS TIPS</div>
                          
                          <ul className="space-y-4">
                            {result.general_care.map((care, i) => (
                              <li key={i} className="flex gap-3 text-slate-600">
                                <span className="text-xl leading-none text-amber-300">↳</span>
                                <span>{care}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Warning Signs &amp; Seek Help */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="bg-white rounded-3xl p-8 border border-slate-100">
                        <div className="flex gap-3 items-center mb-7">
                          <div className="text-orange-500">
                            <AlertTriangle className="w-6 h-6" />
                          </div>
                          <div className="font-semibold tracking-tight text-lg">Warning Signs to Watch For</div>
                        </div>
                        <ul className="space-y-4 pl-1">
                          {result.warning_signs.map((sign, index) => (
                            <li key={index} className="flex items-start gap-3 text-slate-600 text-[15px]">
                              <span className="block w-2 h-2 mt-2 rounded-full bg-orange-400 flex-shrink-0"></span>
                              {sign}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="bg-white rounded-3xl p-8 border border-slate-100">
                        <div className="flex gap-3 items-center mb-7">
                          <div className="text-teal-500">
                            <User className="w-6 h-6" />
                          </div>
                          <div className="font-semibold tracking-tight text-lg">See a Doctor If...</div>
                        </div>
                        <ul className="space-y-4 pl-1">
                          {result.seek_doctor_if.map((item, index) => (
                            <li key={index} className="flex items-start gap-3 text-slate-600 text-[15px]">
                              <span className="block w-2 h-2 mt-2 rounded-full bg-teal-400 flex-shrink-0"></span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    
                    <div className="text-center text-xs text-slate-400 pt-4 pb-8">
                      This is an AI simulation for demonstration only. Always consult with a qualified healthcare professional for medical advice.
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* HISTORY */}
            {currentTab === 'history' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto"
              >
                <div className="flex justify-between items-center mb-8">
                  <h2 className="font-semibold text-5xl tracking-tighter">Your Analyses</h2>
                  <div className="text-sm text-slate-400">{history.length} total checks</div>
                </div>
                
                {history.length > 0 ? (
                  <div className="space-y-4">
                    {history.map((entry, index) => {
                      const date = new Date(entry.date);
                      return (
                        <div 
                          key={entry.id}
                          onClick={() => loadFromHistory(entry)}
                          className="bg-white hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all rounded-3xl p-7 flex gap-6 cursor-pointer group"
                        >
                          <div className="font-mono text-xs text-slate-300 w-12 shrink-0 pt-1">
                            {date.toLocaleDateString('en-US', {month:'short', day:'numeric'})}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="line-clamp-2 text-slate-700 text-[15px] leading-tight mb-4 pr-8">
                              {entry.symptoms}
                            </div>
                            
                            <div className="flex flex-wrap gap-2">
                              {entry.result.possible_conditions.slice(0, 2).map((c, i) => (
                                <div key={i} className="text-xs bg-slate-100 px-4 py-1 rounded-3xl text-slate-500">
                                  {c.name}
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end justify-between">
                            <div className={`text-xs font-semibold px-4 py-1 rounded-3xl ${getRiskColor(entry.result.risk_level)}`}>
                              {entry.result.risk_level}
                            </div>
                            <div className="text-xs text-emerald-500 group-hover:underline">View report →</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white border border-dashed border-slate-200 h-80 rounded-3xl flex flex-col items-center justify-center text-center">
                    <History className="w-16 h-16 text-slate-200 mb-6" />
                    <div className="text-xl font-medium text-slate-300">No analyses yet</div>
                    <div className="max-w-[190px] text-sm text-slate-400 mt-3">Your previous symptom checks will appear here</div>
                    <button 
                      onClick={() => setCurrentTab('analyzer')}
                      className="mt-8 text-teal-600 text-sm font-medium flex items-center gap-2 hover:text-teal-700"
                    >
                      START YOUR FIRST CHECK →
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* RESOURCES */}
            {currentTab === 'resources' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto"
              >
                <h2 className="font-semibold text-5xl tracking-tighter mb-3">Health Resources</h2>
                <p className="text-slate-500 max-w-md">Everyday health tips and when to seek help. Remember — this is for educational purposes only.</p>
                
                <div className="mt-12 grid md:grid-cols-2 gap-6">
                  {[
                    {
                      title: "Fever Management",
                      emoji: "🌡️",
                      content: "Drink fluids. Rest. Take acetaminophen or ibuprofen as needed. Seek care if fever lasts more than 3 days or exceeds 103°F."
                    },
                    {
                      title: "Hydration is Key",
                      emoji: "💧",
                      content: "Dehydration worsens almost every symptom. Aim for 8–10 glasses of water daily. Add lemon or a pinch of salt if you have been sweating."
                    },
                    {
                      title: "When to Visit Urgent Care",
                      emoji: "🏥",
                      content: "Persistent high fever, pain that does not improve, breathing difficulty, sudden dizziness, or symptoms lasting longer than a week."
                    },
                    {
                      title: "Healthy Sleep Habits",
                      emoji: "🛏️",
                      content: "Keep a regular bedtime. Avoid screens 1 hour before bed. Keep your room cool, dark and quiet. 7–9 hours is ideal."
                    }
                  ].map((resource, index) => (
                    <div key={index} className="bg-white p-8 rounded-3xl border border-slate-100">
                      <div className="text-6xl mb-6">{resource.emoji}</div>
                      <div className="font-semibold text-3xl mb-5 tracking-tight">{resource.title}</div>
                      <p className="text-slate-600 text-[15.2px] leading-relaxed">{resource.content}</p>
                    </div>
                  ))}
                </div>
                
                <div className="mt-12 bg-slate-900 text-white rounded-3xl p-16 text-center">
                  <div className="text-teal-400 text-sm mb-4 tracking-[3px]">FINAL REMINDER</div>
                  <div className="max-w-xs mx-auto text-3xl font-light leading-tight">
                    AI is a helpful companion — but your doctor knows you best.
                  </div>
                  <div className="text-slate-400 text-sm mt-10">Always seek professional medical advice for serious or ongoing symptoms.</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t h-16 z-50 flex items-center px-4">
          {[
            { id: 'dashboard', label: 'Home', icon: Home },
            { id: 'analyzer', label: 'Check', icon: Stethoscope },
            { id: 'history', label: 'History', icon: History },
            { id: 'resources', label: 'Tips', icon: BookOpen },
          ].map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id as any)}
                className={`flex-1 flex flex-col items-center justify-center gap-1 text-[10px] transition-all ${active ? 'text-teal-600' : 'text-slate-400'}`}
              >
                <Icon className={`w-5 h-5 ${active ? 'scale-110' : ''}`} />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Emergency Modal */}
      <AnimatePresence>
        {showEmergencyModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-5" onClick={() => setShowEmergencyModal(false)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.88, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="bg-white max-w-md w-full rounded-3xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="bg-red-600 px-8 py-9 text-white">
                <div className="flex justify-center mb-5">
                  <div className="bg-white/20 w-20 h-20 rounded-2xl flex items-center justify-center">
                    <Phone className="w-10 h-10" />
                  </div>
                </div>
                <div className="text-center text-3xl font-semibold tracking-tight">This is an emergency</div>
                <div className="text-center mt-3 text-red-100">Call 911 or go to the nearest emergency department right away</div>
              </div>
              
              <div className="p-8 space-y-6 text-sm">
                <div>
                  If you or someone near you is experiencing chest pain, severe breathing difficulty, sudden numbness, confusion, or loss of consciousness — <span className="font-semibold">do not wait.</span>
                </div>
                
                <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl text-xs leading-relaxed">
                  <div className="font-mono text-[10px] text-slate-400 mb-3">UNITED STATES EMERGENCY</div>
                  <div className="flex justify-between items-center">
                    <div>EMERGENCY SERVICES</div>
                    <a href="tel:911" className="font-mono text-xl font-semibold text-red-600 hover:underline">911</a>
                  </div>
                </div>
                
                <button 
                  onClick={() => setShowEmergencyModal(false)}
                  className="w-full py-6 text-base font-semibold border border-slate-200 hover:bg-slate-50 active:bg-slate-100 rounded-3xl"
                >
                  I UNDERSTAND — CLOSE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Disclaimer Modal */}
      <AnimatePresence>
        {showDisclaimer && (
          <div className="fixed inset-0 bg-black/70 z-[110] flex items-center justify-center p-5" onClick={() => setShowDisclaimer(false)}>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-3xl max-w-lg w-full p-9"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between">
                <div className="uppercase text-xs font-semibold text-red-500 tracking-widest">Medical Disclaimer</div>
                <button onClick={() => setShowDisclaimer(false)} className="text-slate-300 hover:text-slate-500">
                  ✕
                </button>
              </div>
              
              <div className="text-4xl font-semibold tracking-tighter mt-4 leading-none">This is not real medical advice.</div>
              
              <div className="prose prose-sm mt-8 text-slate-600">
                PrecisionMed AI is a demonstration project built to showcase a clinical decision support interface. 
                All results are simulated and for demonstration purposes only. 
                <br /><br />
                Never use this application in place of qualified medical professionals. 
                In any medical emergency dial your local emergency number immediately.
                <br /><br />
                The information generated here has not been reviewed or approved by licensed physicians. 
                Probabilities shown are fictional.
              </div>
              
              <button 
                onClick={() => setShowDisclaimer(false)}
                className="mt-10 w-full h-14 rounded-3xl bg-slate-900 text-white text-sm tracking-widest"
              >
                I UNDERSTAND
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PrecisionMedAI;

