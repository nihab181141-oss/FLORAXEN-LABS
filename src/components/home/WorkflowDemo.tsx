import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Bot, Database, Calendar, CheckCircle2, UserCircle, BrainCircuit, Mail, ArrowRight, RotateCcw, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import WaveDivider from '../ui/WaveDivider';

const pipelineSteps = [
  { id: 'customer', label: 'Customer Request', icon: UserCircle, activeStep: 2, desc: "Message received from customer." },
  { id: 'ai', label: 'AI Processing', icon: BrainCircuit, activeStep: 3, desc: "AI analyzes intent and extracts data." },
  { id: 'crm', label: 'CRM Updated', icon: Database, activeStep: 5, desc: "The customer's information is automatically stored inside your CRM." },
  { id: 'calendar', label: 'Calendar Updated', icon: Calendar, activeStep: 6, desc: "Appointment is seamlessly booked." },
  { id: 'notify', label: 'Alerts Sent', icon: Mail, activeStep: 7, desc: "Confirmation to customer, alert to owner." }
];

export default function WorkflowDemo() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (step === 0) timeout = setTimeout(() => setStep(1), 1000); 
    else if (step === 1) timeout = setTimeout(() => setStep(2), 1500); 
    else if (step === 2) timeout = setTimeout(() => setStep(3), 800); 
    else if (step === 3) timeout = setTimeout(() => setStep(4), 2500); 
    else if (step === 4) timeout = setTimeout(() => setStep(5), 2000); 
    else if (step === 5) timeout = setTimeout(() => setStep(6), 1200); 
    else if (step === 6) timeout = setTimeout(() => setStep(7), 1200); 
    else if (step === 7) timeout = setTimeout(() => setStep(8), 1500); 
    else if (step === 8) timeout = setTimeout(() => setStep(0), 10000); 

    return () => clearTimeout(timeout);
  }, [step]);

  return (
    <section className="py-24 md:py-32 text-heading overflow-hidden relative wave-mesh">
      {/* Background with soft gradients and subtle floating particles */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px] animate-float-slow" />
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[60%] rounded-full bg-violet/5 blur-[120px] animate-float-slow" />
        <div className="absolute -bottom-[20%] left-[20%] w-[60%] h-[50%] rounded-full bg-accent/5 blur-[120px] animate-float" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16 md:mb-24"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">
            See AI Automation in Action
          </h2>
          <p className="text-lg md:text-xl text-body leading-relaxed">
            Watch how Floraxen Labs transforms a customer message into a completed business workflow within seconds.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Chat Window */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="glass rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col h-[500px]">
              <div className="bg-surface-secondary border-b border-border/50 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary relative">
                    <Bot size={20} aria-hidden="true" />
                    <span aria-hidden="true" className="absolute bottom-0 right-0 w-3 h-3 border-2 border-white rounded-full bg-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-heading text-sm">Floraxen AI Agent</h3>
                    <p className="text-[11px] text-emerald-700 font-medium">Online • Responds Instantly</p>
                  </div>
                </div>
                <button onClick={() => setStep(0)} className="text-body hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-full p-2" aria-label="Restart Demo" title="Restart Demo">
                  <RotateCcw size={18} aria-hidden="true" />
                </button>
              </div>
              
              <div className="flex-1 p-6 flex flex-col gap-4 overflow-y-auto bg-surface-secondary/50">
                <AnimatePresence>
                  {step >= 2 && (
                    <motion.div key="msg-1" initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="self-end max-w-[85%]">
                      <div className="bg-primary text-white p-3.5 rounded-2xl rounded-tr-sm shadow-sm text-sm">
                        Hi, I'd like to book an appointment.
                      </div>
                      <div className="text-[10px] text-body text-right mt-1">Just now</div>
                    </motion.div>
                  )}
                  
                  {step === 4 && (
                    <motion.div key="msg-2-typing" initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="self-start">
                      <div className="glass border border-border p-3 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2">
                        <div className="flex gap-1" aria-label="AI is typing">
                          <span className="w-1.5 h-1.5 rounded-full bg-body animate-bounce" />
                          <span className="w-1.5 h-1.5 rounded-full bg-body animate-bounce" style={{ animationDelay: '0.2s' }} />
                          <span className="w-1.5 h-1.5 rounded-full bg-body animate-bounce" style={{ animationDelay: '0.4s' }} />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {step >= 5 && (
                    <motion.div key="msg-2-text" initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="self-start max-w-[85%]">
                      <div className="glass border border-border p-3.5 rounded-2xl rounded-tl-sm shadow-sm text-heading text-sm leading-relaxed">
                        Absolutely! I'd be happy to help.<br/><br/>What date would you prefer?
                      </div>
                      <div className="text-[10px] text-body mt-1">Just now</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              <div className="p-4 glass border-t border-border/50">
                <div className="bg-surface-secondary rounded-full px-4 py-3 flex items-center gap-3 border border-border/50">
                  {step === 1 ? (
                    <div className="flex items-center gap-2 text-body text-sm flex-1" aria-hidden="true">
                      <span className="w-1.5 h-1.5 rounded-full bg-body" />
                      <span className="w-1.5 h-1.5 rounded-full bg-body" />
                      <span className="w-1.5 h-1.5 rounded-full bg-body" />
                    </div>
                  ) : (
                    <div className="text-body text-sm flex-1">Type a message...</div>
                  )}
                  <div aria-hidden="true" className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                    <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Pipeline & Dashboard */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 relative min-h-[500px] lg:h-[500px]">
            {/* Pipeline Overlay Success State */}
            <AnimatePresence>
              {step >= 8 && (
                <motion.div 
                  key="success-overlay"
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 glass z-40 rounded-3xl flex flex-col items-center justify-center p-8 text-center shadow-[0_0_40px_rgba(0,0,0,0.05)] border border-emerald-200"
                >
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", bounce: 0.5 }}
                    className="w-24 h-24 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-6"
                  >
                    <CheckCircle2 size={48} aria-hidden="true" />
                  </motion.div>
                  <h3 className="text-2xl font-bold text-heading mb-8">Appointment Successfully Booked</h3>
                  
                  <div className="space-y-4 w-full max-w-sm text-left">
                    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="flex items-center gap-3 glass p-3 rounded-xl border border-border/50 shadow-sm">
                      <Database size={18} className="text-primary" aria-hidden="true" /> <span className="font-medium text-heading text-sm">Lead Saved</span>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="flex items-center gap-3 glass p-3 rounded-xl border border-border/50 shadow-sm">
                      <Activity size={18} className="text-sky-700" aria-hidden="true" /> <span className="font-medium text-heading text-sm">CRM Updated</span>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="flex items-center gap-3 glass p-3 rounded-xl border border-border/50 shadow-sm">
                      <Mail size={18} className="text-orange-700" aria-hidden="true" /> <span className="font-medium text-heading text-sm">Email Sent</span>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="flex items-center gap-3 glass p-3 rounded-xl border border-border/50 shadow-sm">
                      <MessageSquare size={18} className="text-emerald-700" aria-hidden="true" /> <span className="font-medium text-heading text-sm">WhatsApp Confirmation Sent</span>
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Pipeline */}
            <div className="flex flex-col justify-between gap-3 py-2 relative h-full">
              {pipelineSteps.map((item, index) => {
                const isActive = step >= item.activeStep;
                const isAIProcessing = item.id === 'ai' && step >= 3 && step < 5;
                
                return (
                  <div key={item.id} className="relative flex items-center gap-4 group">
                    {/* Connection Line */}
                    {index !== pipelineSteps.length - 1 && (
                      <div aria-hidden="true" className="hidden md:block absolute left-[23px] top-[48px] bottom-[-24px] w-0.5 bg-gray-100 z-0">
                        <motion.div 
                          className="w-full bg-primary" 
                          initial={{ height: 0 }} 
                          animate={{ height: step >= pipelineSteps[index + 1].activeStep ? '100%' : '0%' }}
                          transition={{ duration: 0.4 }}
                        />
                      </div>
                    )}
                    
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center relative z-10 transition-all duration-500 shrink-0 ${isActive ? 'bg-primary text-white shadow-[0_4px_20px_rgba(59,91,255,0.3)]' : 'bg-surface border border-border text-body'}`}>
                      <item.icon size={20} aria-hidden="true" />
                    </div>
                    
                    <div className={`flex-1 p-3.5 rounded-2xl border transition-all duration-500 relative ${isActive ? 'bg-surface border-primary/20 shadow-sm' : 'bg-surface border-border/50 opacity-80'}`}>
                      <h3 className="font-semibold text-heading text-sm flex justify-between items-center">
                        {item.label}
                        {isAIProcessing && <span aria-hidden="true" className="flex w-2 h-2 bg-primary rounded-full" />}
                      </h3>
                      
                      {/* Tooltip on Hover */}
                      <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 w-48 bg-heading text-white text-xs p-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl hidden lg:block">
                        {item.desc}
                        <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-heading" />
                      </div>

                      {/* AI Processing Badges */}
                      {item.id === 'ai' && step >= 3 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="text-[9px] uppercase tracking-wider font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-sm">Intent Detected</motion.span>
                          <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 }} className="text-[9px] uppercase tracking-wider font-bold bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-sm">Customer Qualified</motion.span>
                          <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.0 }} className="text-[9px] uppercase tracking-wider font-bold bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded-sm">Appointment Req</motion.span>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            
            {/* Dashboard */}
            <div className="glass rounded-3xl p-5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] h-full flex flex-col relative z-30">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-heading text-sm">Live Dashboard</h3>
                <div className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Active</span>
                </div>
              </div>

              <div className="flex flex-col gap-3 flex-1">
                {/* Metric 1 */}
                <div className={`p-4 rounded-2xl border transition-all duration-500 ${step >= 5 ? 'bg-primary/15 border-primary/40 shadow-sm' : 'bg-surface border-border'}`}>
                  <div className="text-xs font-medium text-body mb-1">New Leads</div>
                  <div className="text-2xl font-bold text-heading flex items-center gap-2">
                    142
                    <AnimatePresence>
                      {step >= 5 && (
                        <motion.span key="metric-1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-xs font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                          +1
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
                
                {/* Metric 2 */}
                <div className={`p-4 rounded-2xl border transition-all duration-500 ${step >= 6 ? 'bg-accent/15 border-accent/40 shadow-sm' : 'bg-surface border-border'}`}>
                  <div className="text-xs font-medium text-body mb-1">Appointments Today</div>
                  <div className="text-2xl font-bold text-heading flex items-center gap-2">
                    28
                    <AnimatePresence>
                      {step >= 6 && (
                        <motion.span key="metric-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-xs font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                          +1
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="grid grid-cols-2 gap-3 mt-auto">
                  <div className={`p-3 rounded-2xl border transition-all duration-500 ${step >= 4 ? 'bg-primary/5 border-primary/20' : 'bg-surface border-border'}`}>
                    <div className="text-[11px] font-medium text-body mb-1">Response Time</div>
                    <div className="text-lg font-bold text-primary">1.2s</div>
                  </div>
                  <div className={`p-3 rounded-2xl border transition-all duration-500 ${step >= 8 ? 'bg-emerald-50 border-emerald-200' : 'bg-surface border-border'}`}>
                    <div className="text-[11px] font-medium text-body mb-1">Automation Success</div>
                    <div className="text-lg font-bold text-emerald-700">100%</div>
                  </div>
                </div>
                
                <div className="p-3 rounded-2xl border border-border glass mt-1">
                  <div className="text-[11px] font-medium text-body mb-1">Customer Satisfaction</div>
                  <div className="flex items-center gap-0.5 text-amber-500" aria-label="5 out of 5 stars">
                    {[1,2,3,4,5].map(i => (
                      <svg key={i} aria-hidden="true" className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-20 text-center relative z-10">
          <h3 className="text-2xl md:text-3xl font-bold text-heading mb-8">Ready to automate your business?</h3>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link to="/book" className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.39)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.23)] hover:-translate-y-0.5">
              Book Free Consultation
            </Link>
            <Link to="/audit" className="inline-flex items-center justify-center gap-2 bg-surface hover:bg-surface-secondary text-heading border border-border px-8 py-4 rounded-full text-lg font-semibold transition-all hover:border-primary/50 shadow-sm">
              Request Free AI Audit
            </Link>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 w-full">
        <WaveDivider fill="#FDF8F3" />
      </div>
    </section>
  );
}
