import { useRef, useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Trash2, RotateCcw, Ruler, Camera, Box, Minus } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

interface Line {
  id: string;
  start: Point;
  end: Point;
  distance: number;
  color: string;
}

interface PlacedObject {
  id: string;
  type: 'camera' | 'switch';
  x: number;
  y: number;
  rotation: number;
}

interface MeasurementCanvasProps {
  imageSrc: string;
  pixelsPerCm: number;
  onMeasurementsChange: (lines: Line[]) => void;
}

type ToolMode = 'measure' | 'place-camera' | 'place-switch';

export function MeasurementCanvas({ 
  imageSrc, 
  pixelsPerCm, 
  onMeasurementsChange 
}: MeasurementCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [currentLine, setCurrentLine] = useState<Line | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [mode, setMode] = useState<ToolMode>('measure');
  const [objects, setObjects] = useState<PlacedObject[]>([]);
  const [selectedObject, setSelectedObject] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const scaleRef = useRef(1);

  // Cargar imagen y ajustar canvas al contenedor
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      setImageLoaded(true);
      resizeCanvas();
    };
    img.src = imageSrc;
  }, [imageSrc]);

  // Manejar resize de ventana
  useEffect(() => {
    const handleResize = () => {
      if (imageLoaded) {
        resizeCanvas();
        redrawCanvas();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [imageLoaded, lines, currentLine, objects]);

  const resizeCanvas = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const img = imageRef.current;
    if (!canvas || !container || !img) return;

    const containerWidth = container.clientWidth - 32;
    const containerHeight = window.innerHeight * 0.6;

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const containerRatio = containerWidth / containerHeight;

    let canvasWidth: number;
    let canvasHeight: number;

    if (imgRatio > containerRatio) {
      canvasWidth = containerWidth;
      canvasHeight = containerWidth / imgRatio;
    } else {
      canvasHeight = containerHeight;
      canvasWidth = containerHeight * imgRatio;
    }

    scaleRef.current = canvasWidth / img.naturalWidth;
    
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
  };

  // Redibujar canvas
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !imageRef.current) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dibujar imagen
    ctx.drawImage(imageRef.current, 0, 0, canvas.width, canvas.height);

    // Dibujar objetos colocados (cámaras, switches)
    objects.forEach(obj => drawObject(ctx, obj));

    // Dibujar líneas guardadas
    lines.forEach(line => drawLine(ctx, line, false));
    
    // Dibujar línea actual
    if (currentLine) {
      drawLine(ctx, currentLine, true);
    }
  }, [lines, currentLine, objects]);

  useEffect(() => {
    if (imageLoaded) {
      redrawCanvas();
    }
  }, [redrawCanvas, imageLoaded]);

  useEffect(() => {
    onMeasurementsChange(lines);
  }, [lines, onMeasurementsChange]);

  const drawObject = (ctx: CanvasRenderingContext2D, obj: PlacedObject) => {
    const size = 30;
    const isSelected = selectedObject === obj.id;
    
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.rotate((obj.rotation * Math.PI) / 180);
    
    // Fondo circular
    ctx.beginPath();
    ctx.arc(0, 0, size / 2 + 4, 0, Math.PI * 2);
    ctx.fillStyle = isSelected ? 'rgba(59, 130, 246, 0.3)' : 'rgba(255, 255, 255, 0.9)';
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#3b82f6' : '#374151';
    ctx.lineWidth = isSelected ? 3 : 2;
    ctx.stroke();
    
    // Icono
    ctx.fillStyle = obj.type === 'camera' ? '#3b82f6' : '#10b981';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(obj.type === 'camera' ? '📷' : '🔌', 0, 0);
    
    // Label
    ctx.rotate(-(obj.rotation * Math.PI) / 180);
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(obj.type === 'camera' ? 'Cámara' : 'Cajetín', 0, size / 2 + 18);
    
    ctx.restore();
  };

  const drawLine = (ctx: CanvasRenderingContext2D, line: Line, isCurrent: boolean) => {
    ctx.strokeStyle = isCurrent ? '#ef4444' : '#3b82f6';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    
    ctx.beginPath();
    ctx.moveTo(line.start.x, line.start.y);
    ctx.lineTo(line.end.x, line.end.y);
    ctx.stroke();

    // Puntos de inicio y fin (más visibles)
    ctx.fillStyle = isCurrent ? '#ef4444' : '#3b82f6';
    
    // Punto inicio
    ctx.beginPath();
    ctx.arc(line.start.x, line.start.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Punto fin
    ctx.beginPath();
    ctx.arc(line.end.x, line.end.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = isCurrent ? '#dc2626' : '#2563eb';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Calcular posición del texto (desplazado perpendicular a la línea)
    const dx = line.end.x - line.start.x;
    const dy = line.end.y - line.start.y;
    const lineLength = Math.sqrt(dx * dx + dy * dy);
    
    // Punto medio
    const midX = (line.start.x + line.end.x) / 2;
    const midY = (line.start.y + line.end.y) / 2;
    
    // Vector perpendicular normalizado
    const perpX = lineLength > 0 ? -dy / lineLength : 0;
    const perpY = lineLength > 0 ? dx / lineLength : 0;
    
    // Desplazar el texto 25px perpendicular a la línea
    const textOffset = 25;
    const textX = midX + perpX * textOffset;
    const textY = midY + perpY * textOffset;

    // Texto de distancia
    const text = `${line.distance.toFixed(1)} cm`;
    ctx.font = 'bold 13px sans-serif';
    const textWidth = ctx.measureText(text).width;
    
    // Fondo del texto con padding
    const padding = 6;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.beginPath();
    ctx.roundRect(
      textX - textWidth/2 - padding, 
      textY - 10 - padding, 
      textWidth + padding * 2, 
      20 + padding * 2,
      4
    );
    ctx.fill();
    
    // Texto
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, textX, textY);
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();

    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const calculateDistance = (p1: Point, p2: Point): number => {
    const pixelDistance = Math.sqrt(
      Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2)
    );
    return pixelDistance / (pixelsPerCm * scaleRef.current);
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    if (mode === 'measure') {
      setIsDrawing(true);
      const newLine: Line = {
        id: Date.now().toString(),
        start: coords,
        end: coords,
        distance: 0,
        color: '#3b82f6'
      };
      setCurrentLine(newLine);
    } else if (mode === 'place-camera' || mode === 'place-switch') {
      const newObject: PlacedObject = {
        id: Date.now().toString(),
        type: mode === 'place-camera' ? 'camera' : 'switch',
        x: coords.x,
        y: coords.y,
        rotation: 0
      };
      setObjects(prev => [...prev, newObject]);
      setSelectedObject(newObject.id);
    }
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing || !currentLine || mode !== 'measure') return;

    const coords = getCoordinates(e);
    if (!coords) return;

    const updatedLine = {
      ...currentLine,
      end: coords,
      distance: calculateDistance(currentLine.start, coords)
    };
    setCurrentLine(updatedLine);
  };

  const handleEnd = () => {
    if (!isDrawing || !currentLine) return;
    
    if (currentLine.distance > 0.5) {
      setLines(prev => [...prev, currentLine]);
    }
    setCurrentLine(null);
    setIsDrawing(false);
  };

  const clearLines = () => {
    setLines([]);
    setCurrentLine(null);
  };

  const undoLastLine = () => {
    setLines(prev => prev.slice(0, -1));
  };

  const clearObjects = () => {
    setObjects([]);
    setSelectedObject(null);
  };

  const removeSelectedObject = () => {
    if (selectedObject) {
      setObjects(prev => prev.filter(o => o.id !== selectedObject));
      setSelectedObject(null);
    }
  };

  const rotateSelectedObject = (delta: number) => {
    if (selectedObject) {
      setObjects(prev => prev.map(o => 
        o.id === selectedObject 
          ? { ...o, rotation: (o.rotation + delta) % 360 }
          : o
      ));
    }
  };

  if (!imageLoaded) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
        <p className="text-gray-500">Cargando imagen...</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="space-y-4">
      {/* Toolbar de herramientas */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          <Button
            variant={mode === 'measure' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('measure')}
            className="gap-1"
          >
            <Ruler className="w-4 h-4" />
            Medir
          </Button>
          <Button
            variant={mode === 'place-camera' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('place-camera')}
            className="gap-1"
          >
            <Camera className="w-4 h-4" />
            Cámara
          </Button>
          <Button
            variant={mode === 'place-switch' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('place-switch')}
            className="gap-1"
          >
            <Box className="w-4 h-4" />
            Cajetín
          </Button>
        </div>

        <div className="w-px h-8 bg-gray-300 mx-1" />

        {mode === 'measure' ? (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={undoLastLine}
              disabled={lines.length === 0}
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Deshacer
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clearLines}
              disabled={lines.length === 0}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Borrar líneas
            </Button>
            <div className="flex items-center gap-1 text-sm text-gray-600 bg-blue-50 px-3 py-1 rounded">
              <Ruler className="w-4 h-4" />
              <span>{lines.length} mediciones</span>
            </div>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => rotateSelectedObject(-45)}
              disabled={!selectedObject}
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Rotar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={removeSelectedObject}
              disabled={!selectedObject}
            >
              <Minus className="w-4 h-4 mr-1" />
              Eliminar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clearObjects}
              disabled={objects.length === 0}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Borrar todo
            </Button>
            <div className="flex items-center gap-1 text-sm text-gray-600 bg-green-50 px-3 py-1 rounded">
              <Camera className="w-4 h-4" />
              <span>{objects.length} objetos</span>
            </div>
          </>
        )}
      </div>

      {/* Indicador de modo */}
      <div className={`text-sm px-3 py-2 rounded-lg ${
        mode === 'measure' 
          ? 'bg-blue-50 text-blue-700' 
          : 'bg-green-50 text-green-700'
      }`}>
        {mode === 'measure' && 'Modo: Toca y arrastra para medir distancias'}
        {mode === 'place-camera' && 'Modo: Toca donde quieres colocar la cámara'}
        {mode === 'place-switch' && 'Modo: Toca donde quieres colocar el cajetín'}
      </div>

      {/* Canvas */}
      <div 
        className="relative border rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden"
        style={{ minHeight: '300px' }}
      >
        <canvas
          ref={canvasRef}
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
          className={`touch-none shadow-lg ${
            mode === 'measure' ? 'cursor-crosshair' : 'cursor-pointer'
          }`}
          style={{ 
            display: 'block',
            maxWidth: '100%',
            height: 'auto'
          }}
        />
      </div>
    </div>
  );
}
