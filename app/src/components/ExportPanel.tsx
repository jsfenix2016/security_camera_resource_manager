import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Download, 
  Printer, 
  FileText, 
  Share2
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { Material } from './MaterialCalculator';

interface ExportPanelProps {
  materials: Material[];
  totalDistance: number;
  imageSrc: string | null;
  projectName: string;
}

export function ExportPanel({ 
  materials, 
  totalDistance, 
  imageSrc,
  projectName 
}: ExportPanelProps) {
  const reportRef = useRef<HTMLDivElement>(null);

  const totalCost = materials.reduce((sum, m) => sum + (m.quantity * m.unitPrice), 0);

  const generatePDF = async () => {
    if (!reportRef.current) return;

    const canvas = await html2canvas(reportRef.current, {
      scale: 2,
      useCORS: true
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    const imgWidth = 210;
    const pageHeight = 295;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`presupuesto-${projectName || 'instalacion'}.pdf`);
  };

  const printReport = () => {
    window.print();
  };

  const exportJSON = () => {
    const data = {
      proyecto: projectName,
      fecha: new Date().toISOString(),
      distanciaTotal: totalDistance,
      materiales: materials,
      costoTotal: totalCost
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `materiales-${projectName || 'instalacion'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const shareWhatsApp = () => {
    const materialList = materials
      .filter(m => m.quantity > 0)
      .map(m => `• ${m.name}: ${m.quantity} ${m.unit} = $${(m.quantity * m.unitPrice).toFixed(2)}`)
      .join('\n');
    
    const text = `*Presupuesto: ${projectName || 'Instalación'}*\n\n` +
      `Distancia total: ${totalDistance.toFixed(1)}m\n` +
      `Costo total: $${totalCost.toFixed(2)}\n\n` +
      `*Materiales:*\n${materialList}`;
    
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-4">
      {/* Botones de acción */}
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={generatePDF} variant="outline" className="w-full">
          <Download className="w-4 h-4 mr-2" />
          Descargar PDF
        </Button>
        <Button onClick={printReport} variant="outline" className="w-full">
          <Printer className="w-4 h-4 mr-2" />
          Imprimir
        </Button>
        <Button onClick={exportJSON} variant="outline" className="w-full">
          <FileText className="w-4 h-4 mr-2" />
          Exportar JSON
        </Button>
        <Button onClick={shareWhatsApp} variant="outline" className="w-full">
          <Share2 className="w-4 h-4 mr-2" />
          Compartir
        </Button>
      </div>

      {/* Vista previa del reporte (para PDF) */}
      <div 
        ref={reportRef} 
        className="bg-white p-6 rounded-lg border print:shadow-none"
      >
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Presupuesto de Instalación
          </h2>
          <p className="text-gray-500">{projectName || 'Proyecto sin nombre'}</p>
          <p className="text-sm text-gray-400">
            {new Date().toLocaleDateString('es-ES', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {imageSrc && (
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 mb-2">Imagen de referencia:</p>
            <img 
              src={imageSrc} 
              alt="Referencia" 
              className="max-h-48 mx-auto rounded-lg"
            />
          </div>
        )}

        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            <strong>Distancia total medida:</strong> {totalDistance.toFixed(2)} metros
          </p>
        </div>

        <table className="w-full mb-6">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="text-left py-2 text-sm font-semibold text-gray-700">Material</th>
              <th className="text-center py-2 text-sm font-semibold text-gray-700">Cantidad</th>
              <th className="text-center py-2 text-sm font-semibold text-gray-700">Unidad</th>
              <th className="text-right py-2 text-sm font-semibold text-gray-700">P. Unit.</th>
              <th className="text-right py-2 text-sm font-semibold text-gray-700">Total</th>
            </tr>
          </thead>
          <tbody>
            {materials.filter(m => m.quantity > 0).map((material, index) => (
              <tr key={material.id} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                <td className="py-2 text-sm">{material.name}</td>
                <td className="text-center py-2 text-sm">{material.quantity}</td>
                <td className="text-center py-2 text-sm">{material.unit}</td>
                <td className="text-right py-2 text-sm">${material.unitPrice.toFixed(2)}</td>
                <td className="text-right py-2 text-sm font-medium">
                  ${(material.quantity * material.unitPrice).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-between items-center pt-4 border-t-2 border-gray-200">
          <span className="text-lg font-semibold text-gray-700">TOTAL:</span>
          <span className="text-2xl font-bold text-blue-600">
            ${totalCost.toFixed(2)}
          </span>
        </div>

        <div className="mt-8 pt-4 border-t text-center text-xs text-gray-400">
          <p>Generado con Medidor de Instalaciones</p>
        </div>
      </div>
    </div>
  );
}
