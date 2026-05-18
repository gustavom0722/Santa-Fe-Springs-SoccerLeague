import { useState, useEffect, FormEvent } from 'react';
import { firebaseService } from '../lib/firebaseService';
import { Field } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { MapPin, Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import { toast } from 'sonner';

export default function FieldManagement() {
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<Omit<Field, 'id'>>({
    name: '',
    address: ''
  });

  useEffect(() => {
    const unsub = firebaseService.subscribeToCollection('fields', (data) => {
      setFields(data);
    });
    return () => unsub();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name) return toast.error('El nombre es requerido');
    
    setLoading(true);
    try {
      if (editingId) {
        await firebaseService.updateDocument('fields', editingId, formData);
        toast.success('Campo actualizado');
        setEditingId(null);
      } else {
        await firebaseService.addDocument('fields', formData);
        toast.success('Campo agregado');
      }
      setFormData({ name: '', address: '' });
    } catch (error) {
      toast.error('Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (field: Field) => {
    setEditingId(field.id);
    setFormData({ name: field.name, address: field.address });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar este campo?')) return;
    try {
      await firebaseService.deleteDocument('fields', id);
      toast.success('Campo eliminado');
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pt-6">
      <Card className="border-slate-200 shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle className="text-xl font-serif text-prussian-blue">
            {editingId ? 'Editar Campo' : 'Agregar Nuevo Campo'}
          </CardTitle>
          <CardDescription>
            Configura los campos (ej: "Santa Anita #1") y sus direcciones para usarlos en el generador.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="space-y-2">
              <Label className="uppercase text-[10px] font-black text-ink-black/40 tracking-wider">Nombre del Campo</Label>
              <Input 
                placeholder='Ej: Santa Anita Field #1'
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="rounded-xl border-slate-200"
              />
            </div>
            <div className="space-y-2">
              <Label className="uppercase text-[10px] font-black text-ink-black/40 tracking-wider">Dirección / Ubicación</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-grayish" />
                <Input 
                  placeholder='Ej: 1000 S Santa Anita Ave, Arcadia, CA'
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  className="pl-10 rounded-xl border-slate-200"
                />
              </div>
            </div>
            <div className="md:col-span-2 flex justify-end gap-2">
              {editingId && (
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={() => {
                    setEditingId(null);
                    setFormData({ name: '', address: '' });
                  }}
                  className="rounded-xl font-bold"
                >
                  <X className="w-4 h-4 mr-2" /> Cancelar
                </Button>
              )}
              <Button 
                type="submit" 
                disabled={loading}
                className="rounded-xl bg-prussian-blue text-white font-bold h-10 px-8 shadow-md"
              >
                {editingId ? <><Save className="w-4 h-4 mr-2" /> Guardar Cambios</> : <><Plus className="w-4 h-4 mr-2" /> Agregar Campo</>}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {fields.map(field => (
          <Card key={field.id} className="border-slate-100 shadow-sm hover:shadow-md transition-shadow rounded-2xl group">
            <CardContent className="p-4 flex flex-col justify-between h-full">
              <div className="space-y-1">
                <h3 className="font-bold text-prussian-blue group-hover:text-primary-blue transition-colors">{field.name}</h3>
                <p className="text-xs text-grayish flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {field.address || 'Sin dirección'}
                </p>
              </div>
              <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-50">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary-blue" onClick={() => handleEdit(field)}>
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-500" onClick={() => handleDelete(field.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
