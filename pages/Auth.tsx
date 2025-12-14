import React, { useState, useEffect } from 'react';
import { Button, Input, Card } from '../components/UI';
import { StorageService } from '../services/storage';
import { UserProfile } from '../types';
import { Lock, Smartphone, ShieldCheck, ArrowRight, RefreshCw, AlertTriangle } from 'lucide-react';

interface AuthProps {
  onAuthenticated: () => void;
}

type AuthStep = 'MOBILE' | 'OTP' | 'PIN_SETUP' | 'PIN_LOGIN' | 'LOCKED';

export const Auth: React.FC<AuthProps> = ({ onAuthenticated }) => {
  const [step, setStep] = useState<AuthStep>('MOBILE');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const existingUser = StorageService.getUser();
    setUser(existingUser);
    if (existingUser) {
      if (existingUser.isLocked) {
        setStep('LOCKED');
      } else {
        setStep('PIN_LOGIN');
      }
    }
  }, []);

  const handleSendOtp = () => {
    if (mobile.length < 10) {
      setError('Please enter a valid mobile number');
      return;
    }
    setError('');
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      // In a real app, this sends SMS. Here we simulate.
      alert(`Your OTP is: 123456`);
      setStep('OTP');
    }, 1000);
  };

  const handleVerifyOtp = () => {
    if (otp !== '123456') {
      setError('Invalid OTP. Use 123456');
      return;
    }
    
    setError('');
    // After OTP, if we are resetting or registering, go to Setup.
    // If we were just logging in via mobile (optional flow), we'd go to PIN.
    // For this requirement: Mobile+OTP is used for Register OR Reset.
    setStep('PIN_SETUP');
  };

  const handlePinSetup = () => {
    if (pin.length !== 6) {
      setError('PIN must be 6 digits');
      return;
    }
    if (pin !== confirmPin) {
      setError('PINs do not match');
      return;
    }

    setLoading(true);
    setTimeout(() => {
        StorageService.resetPin(mobile || user?.mobile || '', pin);
        setLoading(false);
        onAuthenticated();
    }, 500);
  };

  const handlePinLogin = () => {
    if (!user) return;
    
    if (pin === user.pin) {
      StorageService.resetFailedAttempts();
      onAuthenticated();
    } else {
      const updatedUser = StorageService.incrementFailedAttempts();
      setUser(updatedUser);
      setPin('');
      if (updatedUser?.isLocked) {
        setStep('LOCKED');
        setError('Account Locked. Too many failed attempts.');
      } else {
        setError(`Incorrect PIN. ${3 - (updatedUser?.failedAttempts || 0)} attempts remaining.`);
      }
    }
  };

  const handleResetFlow = () => {
    // User wants to reset PIN because they are locked out or forgot it
    setStep('MOBILE');
    setMobile(user?.mobile || '');
    setError('');
  };

  // --- Renders ---

  const renderMobile = () => (
    <div className="space-y-4 animate-in slide-in-from-right duration-300">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto text-blue-600 dark:text-blue-300">
          <Smartphone size={24} />
        </div>
        <h2 className="text-xl font-bold dark:text-white">Welcome</h2>
        <p className="text-slate-500 text-sm">Enter your mobile number to continue</p>
      </div>
      
      <Input
        label="Mobile Number"
        type="tel"
        placeholder="e.g. 9876543210"
        value={mobile}
        onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
        maxLength={15}
      />
      
      {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      
      <Button className="w-full" onClick={handleSendOtp} isLoading={loading}>
        Send OTP <ArrowRight size={16} className="ml-2" />
      </Button>
    </div>
  );

  const renderOtp = () => (
    <div className="space-y-4 animate-in slide-in-from-right duration-300">
       <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto text-purple-600 dark:text-purple-300">
          <ShieldCheck size={24} />
        </div>
        <h2 className="text-xl font-bold dark:text-white">Verify OTP</h2>
        <p className="text-slate-500 text-sm">Enter the code sent to {mobile}</p>
      </div>

      <Input
        label="One Time Password"
        type="text"
        placeholder="123456"
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
        maxLength={6}
        className="text-center tracking-widest text-lg"
      />

      {error && <p className="text-red-500 text-sm text-center">{error}</p>}

      <Button className="w-full" onClick={handleVerifyOtp} isLoading={loading}>
        Verify & Continue
      </Button>
      <button 
        onClick={() => setStep('MOBILE')}
        className="w-full text-center text-sm text-slate-500 hover:text-blue-600 mt-2"
      >
        Change Number
      </button>
    </div>
  );

  const renderPinSetup = () => (
    <div className="space-y-4 animate-in slide-in-from-right duration-300">
       <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto text-green-600 dark:text-green-300">
          <Lock size={24} />
        </div>
        <h2 className="text-xl font-bold dark:text-white">Set Security PIN</h2>
        <p className="text-slate-500 text-sm">Create a 6-digit PIN for your account</p>
      </div>

      <Input
        label="New PIN"
        type="password"
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
        maxLength={6}
        placeholder="******"
        className="text-center tracking-widest text-lg"
      />
      
      <Input
        label="Confirm PIN"
        type="password"
        value={confirmPin}
        onChange={(e) => setConfirmPin(e.target.value.replace(/[^0-9]/g, ''))}
        maxLength={6}
        placeholder="******"
        className="text-center tracking-widest text-lg"
      />

      {error && <p className="text-red-500 text-sm text-center">{error}</p>}

      <Button className="w-full" onClick={handlePinSetup} isLoading={loading}>
        Set PIN & Login
      </Button>
    </div>
  );

  const renderPinLogin = () => (
    <div className="space-y-4 animate-in zoom-in-95 duration-300">
       <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto text-blue-600 dark:text-blue-300">
          <Lock size={24} />
        </div>
        <h2 className="text-xl font-bold dark:text-white">Enter PIN</h2>
        <p className="text-slate-500 text-sm">Enter your 6-digit PIN to access CleverlyPOS</p>
      </div>

      <div className="py-4">
        <Input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
            maxLength={6}
            placeholder="• • • • • •"
            className="text-center tracking-[1em] text-2xl font-bold h-14"
            autoFocus
        />
      </div>

      {error && <p className="text-red-500 text-sm text-center animate-pulse">{error}</p>}

      <Button className="w-full h-12" onClick={handlePinLogin} isLoading={loading}>
        Unlock
      </Button>
      
      <div className="text-center">
         <button 
           onClick={handleResetFlow}
           className="text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
         >
           Forgot PIN?
         </button>
      </div>
    </div>
  );

  const renderLocked = () => (
    <div className="space-y-6 text-center animate-in zoom-in-95 duration-300">
       <div className="w-16 h-16 bg-red-100 dark:bg-red-900/50 rounded-full flex items-center justify-center mx-auto text-red-600 dark:text-red-400">
          <AlertTriangle size={32} />
       </div>
       <div>
         <h2 className="text-2xl font-bold text-red-600 dark:text-red-400">Account Locked</h2>
         <p className="text-slate-600 dark:text-slate-300 mt-2">
            You have entered the wrong PIN 3 times. For security, you must reset your PIN using your mobile number.
         </p>
       </div>

       <Button className="w-full bg-red-600 hover:bg-red-700" onClick={handleResetFlow}>
          <RefreshCw size={18} className="mr-2" /> Reset PIN via OTP
       </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 shadow-xl border-t-4 border-t-blue-600">
         <div className="mb-6 text-center border-b border-slate-100 dark:border-slate-800 pb-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-lg">C</div>
                CleverlyPOS
            </h1>
         </div>

         {step === 'MOBILE' && renderMobile()}
         {step === 'OTP' && renderOtp()}
         {step === 'PIN_SETUP' && renderPinSetup()}
         {step === 'PIN_LOGIN' && renderPinLogin()}
         {step === 'LOCKED' && renderLocked()}
      </Card>
    </div>
  );
};