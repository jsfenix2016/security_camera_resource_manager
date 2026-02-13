import { useState, Fragment } from 'react';
import { useCamera } from '@/hooks/useCamera';
import { MeasurementCanvas } from '@/components/MeasurementCanvas';
import { CalibrationDialog } from '@/components/CalibrationDialog';
import { MaterialCalculator, type Material } from '@/components/MaterialCalculator';
import { ExportPanel } from '@/components/ExportPanel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Camera, 
  Upload, 
  Ruler, 
  Calculator, 
  FileDown, 
  RotateCcw,
  Check,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import './App.css';

interface Line {
  id: string;
  start: { x: number; y: number };
  end: { x: number; y: number };
  distance: number;
  color: string;
}

type Step = 'capture' | 'calibrate' | 'measure' | 'calculate' | 'export';

function App() {
  const { videoRef, isActive, photo, startCamera, takePhoto, resetPhoto } = useCamera();
  const [currentStep, setCurrentStep] = useState<Step>('capture');
  const [pixelsPerCm, setPixelsPerCm] = useState<number>(0);
  const [showCalibration, setShowCalibration] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [projectName, setProjectName] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const activeImage = photo || uploadedImage;
  const totalDistance = lines.reduce((sum, line) => sum + line.distance, 0) / 100; // convertir a metros

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCalibrate = (ppc: number) => {
    setPixelsPerCm(ppc);
    setShowCalibration(false);
    setCurrentStep('measure');
  };

  const resetAll = () => {
    resetPhoto();
    setUploadedImage(null);
    setLines([]);
    setMaterials([]);
    setPixelsPerCm(0);
    setCurrentStep('capture');
    setProjectName('');
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center gap-2 mb-6 flex-wrap">
      {[
        { key: 'capture', label: 'Foto', icon: Camera },
        { key: 'calibrate', label: 'Calibrar', icon: Ruler },
        { key: 'measure', label: 'Medir', icon: Check },
        { key: 'calculate', label: 'Materiales', icon: Calculator },
        { key: 'export', label: 'Exportar', icon: FileDown },
      ].map((step, index) => {
        const Icon = step.icon;
        const isActive = currentStep === step.key;
        const isPast = ['capture', 'calibrate', 'measure', 'calculate', 'export'].indexOf(currentStep) > 
                       ['capture', 'calibrate', 'measure', 'calculate', 'export'].indexOf(step.key as Step);
        
        return (
          <Fragment key={step.key}>
            <div 
              className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm ${
                isActive 
                  ? 'bg-blue-600 text-white' 
                  : isPast 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-gray-100 text-gray-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{step.label}</span>
            </div>
            {index < 4 && (
              <ArrowRight className="w-4 h-4 text-gray-300" />
            )}
          </Fragment>
        );
      })}
    </div>
  );

  const renderCaptureStep = () => (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        {/* Opción 1: Cámara */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Camera className="w-5 h-5" />
              Usar cámara
            </h3>
            
            {isActive ? (
              <div className="space-y-4">
                <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                </div>
                <Button onClick={takePhoto} className="w-full">
                  <Camera className="w-4 h-4 mr-2" />
                  Tomar foto
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                  <p className="text-gray-400">La cámara se mostrará aquí</p>
                </div>
                <Button onClick={startCamera} className="w-full">
                  <Camera className="w-4 h-4 mr-2" />
                  Activar cámara
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Opción 2: Subir imagen */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Subir imagen
            </h3>
            
            <div className="space-y-4">
              <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                <Label 
                  htmlFor="image-upload" 
                  className="cursor-pointer flex flex-col items-center p-4"
                >
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-500">Click para seleccionar imagen</span>
                </Label>
                <Input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
              
              {uploadedImage && (
                <div className="aspect-video rounded-lg overflow-hidden">
                  <img 
                    src={uploadedImage} 
                    alt="Cargada" 
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {activeImage && (
        <div className="flex justify-center">
          <Button 
            size="lg"
            onClick={() => setCurrentStep('calibrate')}
          >
            Continuar
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}
    </div>
  );

  const renderCalibrateStep = () => (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Calibración de escala</h3>
          <p className="text-gray-600 mb-4">
            Para obtener mediciones precisas, necesitamos calibrar la escala de la imagen. 
            Selecciona un objeto de referencia conocido en la imagen.
          </p>
          
          {activeImage && (
            <div className="aspect-video rounded-lg overflow-hidden mb-4 border">
              <img 
                src={activeImage} 
                alt="Calibración" 
                className="w-full h-full object-contain bg-gray-100"
              />
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => setCurrentStep('capture')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
            <Button onClick={() => setShowCalibration(true)}>
              <Ruler className="w-4 h-4 mr-2" />
              Calibrar escala
            </Button>
          </div>
        </CardContent>
      </Card>

      {pixelsPerCm > 0 && (
        <div className="p-4 bg-green-50 rounded-lg flex items-center justify-between">
          <div>
            <p className="font-medium text-green-800">Escala calibrada</p>
            <p className="text-sm text-green-600">
              {pixelsPerCm.toFixed(2)} píxeles = 1 cm
            </p>
          </div>
          <Button onClick={() => setCurrentStep('measure')}>
            Continuar
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}

      <CalibrationDialog
        isOpen={showCalibration}
        onClose={() => setShowCalibration(false)}
        onCalibrate={handleCalibrate}
        imageSrc={activeImage || ''}
      />
    </div>
  );

  const renderMeasureStep = () => (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Dibujar mediciones</h3>
            <div className="text-sm text-gray-600">
              Distancia total: <strong>{totalDistance.toFixed(2)} m</strong>
            </div>
          </div>
          
          {activeImage && pixelsPerCm > 0 && (
            <MeasurementCanvas
              imageSrc={activeImage}
              pixelsPerCm={pixelsPerCm}
              onMeasurementsChange={setLines}
            />
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={() => setCurrentStep('calibrate')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
        <Button 
          onClick={() => setCurrentStep('calculate')}
          disabled={lines.length === 0}
        >
          Continuar
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );

  const renderCalculateStep = () => (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <div className="mb-4">
            <Label htmlFor="project-name">Nombre del proyecto</Label>
            <Input
              id="project-name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Ej: Cámara Oficina Principal"
            />
          </div>

          <MaterialCalculator
            totalDistance={totalDistance}
            onMaterialsChange={setMaterials}
          />
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={() => setCurrentStep('measure')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
        <Button onClick={() => setCurrentStep('export')}>
          Continuar
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );

  const renderExportStep = () => (
    <div className="space-y-4">
      <ExportPanel
        materials={materials}
        totalDistance={totalDistance}
        imageSrc={activeImage}
        projectName={projectName}
      />

      <div className="flex justify-center gap-2">
        <Button variant="outline" onClick={() => setCurrentStep('calculate')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
        <Button variant="outline" onClick={resetAll}>
          <RotateCcw className="w-4 h-4 mr-2" />
          Nuevo proyecto
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Medidor de Instalaciones
              </h1>
              <p className="text-sm text-gray-500">
                Calcula materiales para instalaciones de cámaras y cableado
              </p>
            </div>
            {activeImage && (
              <Button variant="ghost" size="sm" onClick={resetAll}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reiniciar
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {renderStepIndicator()}

        {currentStep === 'capture' && renderCaptureStep()}
        {currentStep === 'calibrate' && renderCalibrateStep()}
        {currentStep === 'measure' && renderMeasureStep()}
        {currentStep === 'calculate' && renderCalculateStep()}
        {currentStep === 'export' && renderExportStep()}
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 py-6 text-center text-sm text-gray-400">
        <p>Medidor de Instalaciones v1.0 - Prototipo</p>
      </footer>
    </div>
  );
}

export default App;
