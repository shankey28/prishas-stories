import React from 'react';
import { Speaker, Smartphone, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const BluetoothInstructionModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-fade-in relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
        >
          <X size={20} />
        </button>

        <h3 className="font-display text-2xl font-bold text-brand-purple mb-4 text-center">
          Play on Google Home
        </h3>

        <div className="space-y-6 text-gray-600">
          <p className="text-center">
            To hear Prisha's stories on your Google Home Mini, follow these steps:
          </p>

          <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-xl">
            <div className="bg-blue-100 p-3 rounded-full">
              <Speaker className="text-blue-600" size={24} />
            </div>
            <div className="text-sm">
              <span className="font-bold block">1. Enable Bluetooth</span>
              Say "Hey Google, turn on Bluetooth" to your speaker.
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-pink-50 rounded-xl">
            <div className="bg-pink-100 p-3 rounded-full">
              <Smartphone className="text-pink-600" size={24} />
            </div>
            <div className="text-sm">
              <span className="font-bold block">2. Connect Device</span>
              Go to Bluetooth settings on this device and select your Google Home speaker.
            </div>
          </div>

          <div className="text-center text-sm italic text-gray-500 mt-4">
            Now all audio from this app will play through your speaker!
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="w-full mt-6 py-3 bg-brand-purple text-white font-bold rounded-xl hover:bg-purple-400 transition-colors shadow-lg"
        >
          Got it!
        </button>
      </div>
    </div>
  );
};

export default BluetoothInstructionModal;