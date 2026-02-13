import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Ruler, CreditCard, FileText, Box } from 'lucide-react';

interface CalibrationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCalibrate: (pixelsPerCm: number) => void;
  imageSrc: string;
}

const PRESETS = [
  { name: 'Tarjeta de crédito', width: 8.5, icon: CreditCard },
  { name: 'DIN A4 (ancho)', width: 21.0, icon: FileText },
  { name: 'Caja de switches estándar', width: 8.0, icon: Box },
  { name: 'Personalizado', width: 0, icon: Ruler },
];

export function CalibrationDialog({ 
  isOpen, 
  onClose, 
  onCalibrate, 
  imageSrc 
}: CalibrationDialogProps) {
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [customWidth, setCustomWidth] = useState('');
  const [pixelDistance, setPixelDistance] = useState('');

  const handleCalibrate = () => {
    let realWidth: number;
    
    if (selectedPreset === 3) {
      realWidth = parseFloat(customWidth);
    } else if (selectedPreset !== null) {
      realWidth = PRESETS[selectedPreset].width;
    } else {
      return;
    }

    const pixels = parseFloat(pixelDistance);
    if (!realWidth || !pixels || pixels <= 0) return;

    const pixelsPerCm = pixels / realWidth;
    onCalibrate(pixelsPerCm);
    resetAndClose();
  };

  const resetAndClose = () => {
    setSelectedPreset(null);
    setCustomWidth('');
    setPixelDistance('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={resetAndClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ruler className="w-5 h-5" />
            Calibrar escala
          </DialogTitle>
          <DialogDescription>
            Selecciona un objeto de referencia en la imagen para calibrar las mediciones.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Vista previa de la imagen */}
          <div className="relative h-40 bg-gray-100 rounded-lg overflow-hidden">
            <img 
              src={imageSrc} 
              alt="Referencia" 
              className="w-full h-full object-contain"
            />
          </div>

          {/* Selección de referencia */}
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((preset, index) => {
              const Icon = preset.icon;
              return (
                <button
                  key={index}
                  onClick={() => setSelectedPreset(index)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    selectedPreset === index
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5 mb-2 text-gray-600" />
                  <p className="text-sm font-medium">{preset.name}</p>
                  {preset.width > 0 && (
                    <p className="text-xs text-gray-500">{preset.width} cm</p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Input personalizado */}
          {selectedPreset === 3 && (
            <div>
              <Label htmlFor="custom-width">Ancho real (cm)</Label>
              <Input
                id="custom-width"
                type="number"
                step="0.1"
                placeholder="Ej: 15.5"
                value={customWidth}
                onChange={(e) => setCustomWidth(e.target.value)}
              />
            </div>
          )}

          {/* Input de distancia en píxeles */}
          <div>
            <Label htmlFor="pixel-distance">
              Distancia medida en la imagen (píxeles)
            </Label>
            <Input
              id="pixel-distance"
              type="number"
              placeholder="Ej: 350"
              value={pixelDistance}
              onChange={(e) => setPixelDistance(e.target.value)}
            />
            <p className="text-xs text-gray-500 mt-1">
              Mide con una regla en pantalla o usa un editor de imágenes
            </p>
          </div>

          {/* Botones */}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={resetAndClose}>
              Cancelar
            </Button>
            <Button 
              onClick={handleCalibrate}
              disabled={
                selectedPreset === null ||
                !pixelDistance ||
                (selectedPreset === 3 && !customWidth)
              }
            >
              Calibrar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
