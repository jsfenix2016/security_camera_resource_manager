import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Cable, 
  Box, 
  Wrench, 
  Ruler, 
  Plus,
  Minus,
  Calculator,
  Trash2
} from 'lucide-react';

export interface Material {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  category: 'cable' | 'conduit' | 'hardware' | 'camera' | 'other';
}

export interface CalculationConfig {
  totalDistance: number;
  heightDifference: number;
  includeConduit: boolean;
  conduitType: 'pvc' | 'metal' | 'flexible';
  supportSpacing: number;
  marginPercent: number;
}

interface MaterialCalculatorProps {
  totalDistance: number;
  onMaterialsChange: (materials: Material[]) => void;
}

const DEFAULT_MATERIALS: Material[] = [
  { id: '1', name: 'Cable UTP Cat 6', quantity: 0, unit: 'm', unitPrice: 1.5, category: 'cable' },
  { id: '2', name: 'Tubo PVC 20mm', quantity: 0, unit: 'm', unitPrice: 2.0, category: 'conduit' },
  { id: '3', name: 'Soportes para tubo', quantity: 0, unit: 'ud', unitPrice: 0.5, category: 'hardware' },
  { id: '4', name: 'Tornillos taco 6mm', quantity: 0, unit: 'ud', unitPrice: 0.15, category: 'hardware' },
  { id: '5', name: 'Cinta aislante', quantity: 1, unit: 'ud', unitPrice: 2.5, category: 'other' },
  { id: '6', name: 'Conectores RJ45', quantity: 2, unit: 'ud', unitPrice: 0.8, category: 'other' },
];

export function MaterialCalculator({ 
  totalDistance, 
  onMaterialsChange 
}: MaterialCalculatorProps) {
  const [materials, setMaterials] = useState<Material[]>(DEFAULT_MATERIALS);
  const [config, setConfig] = useState<CalculationConfig>({
    totalDistance,
    heightDifference: 0,
    includeConduit: true,
    conduitType: 'pvc',
    supportSpacing: 0.8,
    marginPercent: 20
  });

  // Calcular materiales automáticamente
  useEffect(() => {
    const cableLength = totalDistance * (1 + config.marginPercent / 100) + config.heightDifference;
    const conduitLength = config.includeConduit ? cableLength : 0;
    const numSupports = Math.ceil(cableLength / config.supportSpacing);
    const numScrews = numSupports * 2;

    setMaterials(prev => prev.map(m => {
      switch (m.id) {
        case '1': // Cable
          return { ...m, quantity: Math.ceil(cableLength) };
        case '2': // Tubo
          return { ...m, quantity: Math.ceil(conduitLength) };
        case '3': // Soportes
          return { ...m, quantity: numSupports };
        case '4': // Tornillos
          return { ...m, quantity: numScrews };
        default:
          return m;
      }
    }));
  }, [totalDistance, config]);

  // Notificar cambios
  useEffect(() => {
    onMaterialsChange(materials);
  }, [materials, onMaterialsChange]);

  const updateMaterial = (id: string, updates: Partial<Material>) => {
    setMaterials(prev => prev.map(m => 
      m.id === id ? { ...m, ...updates } : m
    ));
  };

  const addMaterial = () => {
    const newMaterial: Material = {
      id: Date.now().toString(),
      name: 'Nuevo material',
      quantity: 1,
      unit: 'ud',
      unitPrice: 0,
      category: 'other'
    };
    setMaterials(prev => [...prev, newMaterial]);
  };

  const removeMaterial = (id: string) => {
    setMaterials(prev => prev.filter(m => m.id !== id));
  };

  const totalCost = materials.reduce((sum, m) => sum + (m.quantity * m.unitPrice), 0);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'cable': return <Cable className="w-4 h-4" />;
      case 'conduit': return <Ruler className="w-4 h-4" />;
      case 'hardware': return <Wrench className="w-4 h-4" />;
      case 'camera': return <Box className="w-4 h-4" />;
      default: return <Box className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Configuración */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Calculator className="w-4 h-4" />
            Configuración de cálculo
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Distancia total</Label>
              <p className="text-lg font-semibold">{totalDistance.toFixed(1)} m</p>
            </div>
            <div>
              <Label htmlFor="height-diff" className="text-xs">Diferencia de altura (m)</Label>
              <Input
                id="height-diff"
                type="number"
                step="0.1"
                value={config.heightDifference}
                onChange={(e) => setConfig(prev => ({ 
                  ...prev, 
                  heightDifference: parseFloat(e.target.value) || 0 
                }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="margin" className="text-xs">Margen (%)</Label>
              <Input
                id="margin"
                type="number"
                value={config.marginPercent}
                onChange={(e) => setConfig(prev => ({ 
                  ...prev, 
                  marginPercent: parseFloat(e.target.value) || 0 
                }))}
              />
            </div>
            <div>
              <Label htmlFor="spacing" className="text-xs">Espaciado soportes (m)</Label>
              <Input
                id="spacing"
                type="number"
                step="0.1"
                value={config.supportSpacing}
                onChange={(e) => setConfig(prev => ({ 
                  ...prev, 
                  supportSpacing: parseFloat(e.target.value) || 0.8 
                }))}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="conduit"
              checked={config.includeConduit}
              onCheckedChange={(checked) => setConfig(prev => ({ 
                ...prev, 
                includeConduit: checked as boolean 
              }))}
            />
            <Label htmlFor="conduit" className="text-sm">
              Incluir tubo/conduit
            </Label>
          </div>
        </CardContent>
      </Card>

      {/* Lista de materiales */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Lista de materiales</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {materials.map((material) => (
            <div 
              key={material.id} 
              className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg"
            >
              <div className="text-gray-500">
                {getCategoryIcon(material.category)}
              </div>
              
              <Input
                value={material.name}
                onChange={(e) => updateMaterial(material.id, { name: e.target.value })}
                className="flex-1 text-sm"
              />
              
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => updateMaterial(material.id, { 
                    quantity: Math.max(0, material.quantity - 1) 
                  })}
                >
                  <Minus className="w-3 h-3" />
                </Button>
                
                <Input
                  type="number"
                  value={material.quantity}
                  onChange={(e) => updateMaterial(material.id, { 
                    quantity: parseInt(e.target.value) || 0 
                  })}
                  className="w-16 text-center text-sm"
                />
                
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => updateMaterial(material.id, { 
                    quantity: material.quantity + 1 
                  })}
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
              
              <span className="text-sm text-gray-500 w-12">{material.unit}</span>
              
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-500">$</span>
                <Input
                  type="number"
                  step="0.01"
                  value={material.unitPrice}
                  onChange={(e) => updateMaterial(material.id, { 
                    unitPrice: parseFloat(e.target.value) || 0 
                  })}
                  className="w-20 text-sm"
                />
              </div>
              
              <span className="text-sm font-medium w-20 text-right">
                ${(material.quantity * material.unitPrice).toFixed(2)}
              </span>
              
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-red-500"
                onClick={() => removeMaterial(material.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
          
          <Button
            variant="outline"
            className="w-full mt-2"
            onClick={addMaterial}
          >
            <Plus className="w-4 h-4 mr-2" />
            Agregar material
          </Button>
        </CardContent>
      </Card>

      {/* Total */}
      <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
        <span className="font-medium">Costo total estimado:</span>
        <span className="text-2xl font-bold text-blue-600">
          ${totalCost.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
