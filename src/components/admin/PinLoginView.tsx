'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { StaffUser } from '@/types';
import { 
  Flame, 
  Lock, 
  Delete, 
  RotateCcw, 
  ArrowLeft, 
  ShieldCheck, 
  ChefHat, 
  UtensilsCrossed, 
  Bike, 
  CircleDollarSign,
  Info
} from 'lucide-react';
import { playChimeSound } from '@/lib/soundAlert';

interface PinLoginViewProps {
  onLoginSuccess?: (user: StaffUser) => void;
}

export const PinLoginView: React.FC<PinLoginViewProps> = ({ onLoginSuccess }) => {
  const { loginWithPin, staffList } = useAuth();
  const [pin, setPin] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState<boolean>(false);

  const handleDigit = useCallback((digit: string) => {
    if (pin.length < 6) {
      setPin((prev) => prev + digit);
      setErrorMessage(null);
    }
  }, [pin]);

  const handleDelete = useCallback(() => {
    setPin((prev) => prev.slice(0, -1));
    setErrorMessage(null);
  }, []);

  const handleClear = useCallback(() => {
    setPin('');
    setErrorMessage(null);
  }, []);

  const triggerError = (msg: string) => {
    setErrorMessage(msg);
    setIsShaking(true);
    setTimeout(() => {
      setIsShaking(false);
      setPin('');
    }, 600);
  };

  const handleVerify = useCallback((pinToVerify: string) => {
    if (pinToVerify.length < 4) {
      triggerError('El PIN debe tener al menos 4 dígitos.');
      return;
    }

    const result = loginWithPin(pinToVerify);
    if (result.success && result.user) {
      playChimeSound();
      if (onLoginSuccess) {
        onLoginSuccess(result.user);
      }
    } else {
      triggerError(result.error || 'PIN incorrecto.');
    }
  }, [loginWithPin, onLoginSuccess]);

  // Si el PIN llega a 4 o 6 dígitos y coincide con algún usuario, intentar login automático
  useEffect(() => {
    if (pin.length >= 4) {
      const match = staffList.find((s) => s.pin === pin && s.active);
      if (match) {
        handleVerify(pin);
      } else if (pin.length === 6) {
        handleVerify(pin);
      }
    }
  }, [pin, staffList, handleVerify]);

  // Captura de teclado físico
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === 'Escape') {
        handleClear();
      } else if (e.key === 'Enter') {
        handleVerify(pin);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pin, handleDigit, handleDelete, handleClear, handleVerify]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col justify-between p-4 sm:p-6">
      {/* Top Header */}
      <header className="max-w-md w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition bg-zinc-900 px-3 py-2 rounded-xl border border-zinc-800"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a la Carta</span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-red-600 flex items-center justify-center">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <span className="font-black text-sm tracking-wide">DHANNA</span>
        </div>
      </header>

      {/* Main Card */}
      <main className="max-w-sm w-full mx-auto bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shadow-lg">
          <Lock className="w-7 h-7" />
        </div>

        <div>
          <h1 className="text-xl font-black text-white">Control de Personal</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Ingresa tu PIN numérico para acceder a tu área de trabajo
          </p>
        </div>

        {/* Display de Dígitos (Bolas de PIN) */}
        <div className={`flex items-center justify-center gap-3 py-2 ${isShaking ? 'animate-bounce text-red-400' : ''}`}>
          {[0, 1, 2, 3].map((idx) => {
            const isFilled = pin.length > idx;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                  isFilled
                    ? 'bg-amber-400 border-amber-400 scale-110 shadow-md shadow-amber-400/30'
                    : 'border-zinc-700 bg-zinc-850'
                }`}
              />
            );
          })}
        </div>

        {/* Mensaje de error */}
        {errorMessage && (
          <div className="p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-semibold w-full">
            ⚠️ {errorMessage}
          </div>
        )}

        {/* Teclado Numérico Táctil */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[260px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleDigit(num)}
              className="h-16 rounded-2xl bg-zinc-850 hover:bg-zinc-800 active:scale-95 border border-zinc-750 text-xl font-bold font-mono text-white transition flex items-center justify-center shadow-sm"
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            onClick={handleClear}
            className="h-16 rounded-2xl bg-zinc-850 hover:bg-zinc-800 active:scale-95 border border-zinc-750 text-xs font-bold text-zinc-400 transition flex items-center justify-center"
            title="Limpiar"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-16 rounded-2xl bg-zinc-850 hover:bg-zinc-800 active:scale-95 border border-zinc-750 text-xl font-bold font-mono text-white transition flex items-center justify-center shadow-sm"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="h-16 rounded-2xl bg-zinc-850 hover:bg-zinc-800 active:scale-95 border border-zinc-750 text-zinc-300 transition flex items-center justify-center"
            title="Borrar dígito"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </main>

      {/* Referencia de PINs de Prueba para Evaluación */}
      <footer className="max-w-md w-full mx-auto space-y-2 mt-4">
        <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-2xl p-3 text-xs text-zinc-400">
          <div className="flex items-center gap-1.5 font-bold text-amber-400 mb-2">
            <Info className="w-3.5 h-3.5" />
            <span>PINs de prueba del personal:</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => handleVerify('1234')}
              className="p-1.5 bg-zinc-800 hover:bg-zinc-750 rounded-lg text-left flex items-center justify-between transition"
            >
              <span className="flex items-center gap-1 text-zinc-300">
                <ShieldCheck className="w-3 h-3 text-purple-400" /> Admin:
              </span>
              <strong className="text-amber-400 font-mono">1234</strong>
            </button>

            <button
              type="button"
              onClick={() => handleVerify('2222')}
              className="p-1.5 bg-zinc-800 hover:bg-zinc-750 rounded-lg text-left flex items-center justify-between transition"
            >
              <span className="flex items-center gap-1 text-zinc-300">
                <ChefHat className="w-3 h-3 text-amber-400" /> Cocina:
              </span>
              <strong className="text-amber-400 font-mono">2222</strong>
            </button>

            <button
              type="button"
              onClick={() => handleVerify('3333')}
              className="p-1.5 bg-zinc-800 hover:bg-zinc-750 rounded-lg text-left flex items-center justify-between transition"
            >
              <span className="flex items-center gap-1 text-zinc-300">
                <UtensilsCrossed className="w-3 h-3 text-emerald-400" /> Mesero:
              </span>
              <strong className="text-amber-400 font-mono">3333</strong>
            </button>

            <button
              type="button"
              onClick={() => handleVerify('4444')}
              className="p-1.5 bg-zinc-800 hover:bg-zinc-750 rounded-lg text-left flex items-center justify-between transition"
            >
              <span className="flex items-center gap-1 text-zinc-300">
                <Bike className="w-3 h-3 text-blue-400" /> Delivery:
              </span>
              <strong className="text-amber-400 font-mono">4444</strong>
            </button>

            <button
              type="button"
              onClick={() => handleVerify('5555')}
              className="p-1.5 bg-zinc-800 hover:bg-zinc-750 rounded-lg text-left flex items-center justify-between transition col-span-2 sm:col-span-1"
            >
              <span className="flex items-center gap-1 text-zinc-300">
                <CircleDollarSign className="w-3 h-3 text-teal-400" /> Caja:
              </span>
              <strong className="text-amber-400 font-mono">5555</strong>
            </button>
          </div>
          <p className="text-[10px] text-zinc-500 mt-2 text-center">
            El Administrador puede crear nuevos empleados y cambiar cualquier PIN en el panel.
          </p>
        </div>
      </footer>
    </div>
  );
};
