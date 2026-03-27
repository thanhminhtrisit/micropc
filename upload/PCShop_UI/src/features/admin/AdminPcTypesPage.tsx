import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminPcTypeApi, type IPcType, type IPcTypeRequest, type IPcTypeSlot, type IPcTypeSlotRequest } from './api/adminPcTypeApi';
import { categoryService } from '@/features/catalog/services/CategoryService';
import { toast } from 'react-toastify';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export default function AdminPcTypesPage() {
  const queryClient = useQueryClient();
  
  // States for PcType
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [currentType, setCurrentType] = useState<Partial<IPcType>>({});
  const [selectedPcType, setSelectedPcType] = useState<IPcType | null>(null);

  // States for Slot
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [currentSlot, setCurrentSlot] = useState<Partial<IPcTypeSlot>>({});
  
  // Queries
  const { data: pcTypes = [], isLoading: loadingTypes } = useQuery({
    queryKey: ['adminPcTypes'],
    queryFn: () => adminPcTypeApi.getAllPcTypes()
  });

  const { data: slots = [], isLoading: loadingSlots } = useQuery({
    queryKey: ['adminPcTypeSlots', selectedPcType?.id],
    queryFn: () => adminPcTypeApi.getSlotsByPcTypeId(selectedPcType!.id),
    enabled: !!selectedPcType
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['adminCategoriesAll'],
    queryFn: () => categoryService.getAdminCategories({ page: 0, size: 1000 }).then(res => res.data)
  });
  const categoriesList = categoriesData?.content || [];

  // Mutations for PcType
  const saveTypeMutation = useMutation({
    mutationFn: (data: Partial<IPcType>) => {
      const payload: IPcTypeRequest = {
        code: data.code || '',
        name: data.name || '',
        description: data.description || '',
        isActive: data.isActive ?? true
      };
      return data.id ? adminPcTypeApi.updatePcType(data.id, payload) : adminPcTypeApi.createPcType(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPcTypes'] });
      setIsTypeModalOpen(false);
      toast.success('Lưu mẫu PC thành công!');
    },
    onError: () => toast.error('Lưu mẫu PC thất bại!')
  });

  const deleteTypeMutation = useMutation({
    mutationFn: (id: string) => adminPcTypeApi.deletePcType(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['adminPcTypes'] });
      if (selectedPcType?.id === id) setSelectedPcType(null);
      toast.success('Xóa mẫu PC thành công!');
    },
    onError: () => toast.error('Xóa mẫu PC thất bại, mẫu này có thể không xoá cứng được!')
  });

  // Mutations for Slot
  const saveSlotMutation = useMutation({
    mutationFn: (data: Partial<IPcTypeSlot>) => {
      if (!selectedPcType) throw new Error("No PC Type selected");
      const payload: IPcTypeSlotRequest = {
        slotCode: data.slotCode || '',
        slotName: data.slotName || '',
        minQty: data.minQty ?? 1,
        maxQty: data.maxQty ?? 1,
        isRequired: data.isRequired ?? true,
        sortOrder: data.sortOrder ?? 0,
        categoryIds: data.categories?.map(c => c.id) || []
      };
      return data.id ? adminPcTypeApi.updateSlot(selectedPcType.id, data.id, payload) : adminPcTypeApi.createSlot(selectedPcType.id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPcTypeSlots'] });
      setIsSlotModalOpen(false);
      toast.success('Lưu khe cắm thành công!');
    },
    onError: () => toast.error('Lưu khe cắm thất bại!')
  });

  const deleteSlotMutation = useMutation({
    mutationFn: (id: string) => adminPcTypeApi.deleteSlot(selectedPcType!.id, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPcTypeSlots'] });
      toast.success('Xóa khe cắm thành công!');
    },
    onError: () => toast.error('Xóa khe cắm thất bại!')
  });

  return (
    <div className="p-8 w-full max-w-[1600px] mx-auto flex flex-col xl:flex-row gap-6 items-start">
      
      {/* Cột Trái: Danh sách Mẫu PC */}
      <div className={`flex flex-col flex-1 w-full transition-all duration-300 ${selectedPcType ? 'xl:w-5/12' : 'xl:w-full'}`}>
        <div className="flex justify-between items-end gap-4 mb-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-slate-900 dark:text-white text-3xl font-extrabold tracking-tight">Mẫu PC Build</h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm">Quản lý các loại máy tính.</p>
          </div>
          <Button onClick={() => { setCurrentType({ name: '', code: '', description: '', isActive: true }); setIsTypeModalOpen(true); }} className="bg-[var(--accent-blue)] hover:bg-blue-600 text-white font-bold h-10 px-6 rounded-lg pointer-events-auto">
            Thêm Mới
          </Button>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex-1">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                <TableHead className="py-4 font-bold uppercase text-xs px-4">Mã - Tên</TableHead>
                <TableHead className="py-4 font-bold uppercase text-xs text-center w-24">Trạng thái</TableHead>
                <TableHead className="py-4 font-bold uppercase text-xs text-right px-4 w-28">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loadingTypes ? (
                <TableRow><TableCell colSpan={3} className="text-center py-8 text-slate-500">Đang tải danh sách Mẫu PC...</TableCell></TableRow>
              ) : pcTypes.map(t => (
                <TableRow key={t.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer ${selectedPcType?.id === t.id ? 'bg-blue-50 dark:bg-blue-900/20 shadow-inner' : ''}`} onClick={() => setSelectedPcType(t)}>
                  <TableCell className="py-3 px-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{t.name} <span className="text-xs ml-1 bg-slate-100 text-slate-500 dark:bg-slate-800 px-1 py-0.5 rounded">{t.code}</span></span>
                      {t.description && <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-xs xl:max-w-[200px]" title={t.description}>{t.description}</span>}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-center px-4">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${t.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                      {t.isActive ? 'Hoạt Động' : 'Đã Tắt'}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 text-right px-4">
                    <div className="flex justify-end gap-1">
                       <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setCurrentType(t); setIsTypeModalOpen(true); }} className="text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 h-8 w-8"><span className="material-symbols-outlined text-[18px]">edit</span></Button>
                       <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); if(confirm('Bạn muốn tắt trạng thái mẫu máy này?')) deleteTypeMutation.mutate(t.id); }} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 h-8 w-8"><span className="material-symbols-outlined text-[18px]">delete</span></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {pcTypes.length === 0 && !loadingTypes && <TableRow><TableCell colSpan={3} className="text-center py-8 text-slate-500">Chưa có mẫu máy nào.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Cột Phải: Khe Cắm (Slots) */}
      {selectedPcType && (
        <div className="flex flex-col flex-1 w-full xl:w-7/12 animate-[fadeIn_0.3s_ease-out]">
          <div className="flex justify-between items-end gap-4 mb-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-slate-900 dark:text-white text-2xl font-extrabold tracking-tight flex items-center gap-2">
                Cấu Hình Khe Cắm
                <span className="material-symbols-outlined text-green-500 text-xl">dns</span>
              </h2>
              <p className="text-blue-600 dark:text-blue-400 font-bold text-sm bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded w-fit capitalize">Cho máy: {selectedPcType.name}</p>
            </div>
            <Button onClick={() => { setCurrentSlot({ slotName: '', slotCode: '', minQty: 1, maxQty: 1, isRequired: true, sortOrder: 0, categories: [] }); setIsSlotModalOpen(true); }} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-10 px-6 rounded-lg pointer-events-auto shadow-md">
              Thêm Khe Cắm Mới
            </Button>
          </div>

          <div className="overflow-hidden rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-slate-900 flex-1 shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-emerald-50 dark:bg-slate-800 border-b border-emerald-100 dark:border-emerald-900/30">
                  <TableHead className="py-4 font-bold uppercase text-xs px-4 w-12 text-center">TT</TableHead>
                  <TableHead className="py-4 font-bold uppercase text-xs px-4">Tên Khe Cắm & Mã</TableHead>
                  <TableHead className="py-4 font-bold uppercase text-xs px-4 w-32">SL(Min-Max)</TableHead>
                  <TableHead className="py-4 font-bold uppercase text-xs text-center w-24 px-4">Bắt Buộc</TableHead>
                  <TableHead className="py-4 font-bold uppercase text-xs text-right px-4 w-24">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-emerald-50 dark:divide-slate-800">
                {loadingSlots ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-10 text-slate-500">Đang tải khe cắm...</TableCell></TableRow>
                ) : slots.map(s => (
                  <TableRow key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 group">
                    <TableCell className="py-3 px-4 text-center font-black text-slate-400 group-hover:text-emerald-500">{s.sortOrder}</TableCell>
                    <TableCell className="py-3 px-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{s.slotName}</span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded uppercase tracking-wider">{s.slotCode}</span>
                          <span className="text-[11px] text-slate-400" title={s.categories?.map(c => c.name).join(', ')}>
                            {s.categories && s.categories.length > 0 ? `${s.categories.length} Danh mục map` : 'Chưa map Danh mục'}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-4 font-medium text-slate-600 dark:text-slate-400">
                      {s.minQty} - {s.maxQty}
                    </TableCell>
                    <TableCell className="py-3 px-4 text-center">
                      <span className={`material-symbols-outlined rounded-full w-6 h-6 inline-flex items-center justify-center text-sm ${s.isRequired ? 'text-white bg-red-500' : 'text-slate-400 bg-slate-100 dark:bg-slate-800'}`}>
                        {s.isRequired ? 'priority_high' : 'remove'}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" onClick={() => { setCurrentSlot(s); setIsSlotModalOpen(true); }} className="text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 h-8 w-8"><span className="material-symbols-outlined text-[18px]">edit</span></Button>
                        <Button variant="ghost" size="icon" onClick={() => { if(confirm('Bạn có cực kỳ chắc chắn muốn xóa Slot này? Có thể gây lỗi nếu đã lưu bill.')) deleteSlotMutation.mutate(s.id); }} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 h-8 w-8"><span className="material-symbols-outlined text-[18px]">delete_forever</span></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {slots.length === 0 && !loadingSlots && <TableRow><TableCell colSpan={5} className="text-center py-10 text-slate-500 flex-col flex items-center justify-center gap-2"><span className="material-symbols-outlined text-4xl text-slate-300">dns</span> Chưa cấu hình mảnh phụ kiện nào cho loại PC này.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Modal Mẫu PC */}
      <Dialog open={isTypeModalOpen} onOpenChange={setIsTypeModalOpen}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
              <span className="material-symbols-outlined text-blue-500">add_to_queue</span>
              {currentType.id ? 'Sửa Thông Tin PC' : 'Tạo Mẫu PC Mới'}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div>
              <Label className="mb-1 block">Mã quản lý (Code) <span className="text-red-500">*</span></Label>
              <Input value={currentType.code} onChange={e => setCurrentType({...currentType, code: e.target.value.toUpperCase().replace(/\s/g, '_')})} placeholder="VD: GAMING_PRO" className="font-mono bg-slate-50 dark:bg-slate-800/50" />
            </div>
            <div>
              <Label className="mb-1 block">Tên hiển thị <span className="text-red-500">*</span></Label>
              <Input value={currentType.name} onChange={e => setCurrentType({...currentType, name: e.target.value})} placeholder="VD: PC Gaming Cao Cấp" className="bg-slate-50 dark:bg-slate-800/50" />
            </div>
            <div>
              <Label className="mb-1 block">Mô tả hiển thị</Label>
              <Textarea 
                value={currentType.description || ''} 
                onChange={e => setCurrentType({...currentType, description: e.target.value})} 
                placeholder="Mô tả mẫu máy dùng làm gì..." 
                className="bg-slate-50 dark:bg-slate-800/50 resize-none"
                rows={3}
              />
            </div>
            <div className="flex items-center space-x-3 mt-1 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
              <Switch id="is-active" checked={currentType.isActive !== false} onCheckedChange={checked => setCurrentType({...currentType, isActive: checked})} />
              <Label htmlFor="is-active" className="cursor-pointer font-semibold text-slate-700 dark:text-slate-200">Hiển thị cho khách hàng chọn</Label>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="ghost" onClick={() => setIsTypeModalOpen(false)}>Hủy Bỏ</Button>
            <Button onClick={() => saveTypeMutation.mutate(currentType)} className="bg-blue-600 text-white hover:bg-blue-700 px-6 font-bold shadow-md">Lưu Mẫu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Khe Cắm */}
      <Dialog open={isSlotModalOpen} onOpenChange={setIsSlotModalOpen}>
        <DialogContent className="sm:max-w-xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto hidden-scrollbar">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
              <span className="material-symbols-outlined text-emerald-500">settings_input_component</span>
              {currentSlot.id ? 'Sửa Tiêu Chuẩn Slot' : 'Thêm Tiêu Chuẩn Slot'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="col-span-2 sm:col-span-1">
              <Label className="mb-1 block text-slate-700 dark:text-slate-300">Mã Slot Code <span className="text-red-500">*</span></Label>
              <Input value={currentSlot.slotCode} onChange={e => setCurrentSlot({...currentSlot, slotCode: e.target.value.toLowerCase().replace(/\s/g, '_')})} placeholder="VD: vga, cpu, ram" className="font-mono bg-slate-50 dark:bg-slate-800/50" />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <Label className="mb-1 block text-slate-700 dark:text-slate-300">Tên hiển thị <span className="text-red-500">*</span></Label>
              <Input value={currentSlot.slotName} onChange={e => setCurrentSlot({...currentSlot, slotName: e.target.value})} placeholder="VD: Vi Xử Lý, RAM" className="bg-slate-50 dark:bg-slate-800/50" />
            </div>
            
            <div className="col-span-1 border border-slate-200 dark:border-slate-700 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/30">
              <Label className="mb-1 block text-slate-500 text-xs">SL Tối Thiểu (Min) <span className="text-red-500">*</span></Label>
              <Input type="number" min={0} value={currentSlot.minQty} onChange={e => setCurrentSlot({...currentSlot, minQty: Number(e.target.value)})} className="bg-white dark:bg-slate-900 h-9" />
            </div>
            <div className="col-span-1 border border-slate-200 dark:border-slate-700 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/30">
              <Label className="mb-1 block text-slate-500 text-xs">SL Tối Đa (Max) <span className="text-red-500">*</span></Label>
              <Input type="number" min={1} value={currentSlot.maxQty} onChange={e => setCurrentSlot({...currentSlot, maxQty: Number(e.target.value)})} className="bg-white dark:bg-slate-900 h-9" />
            </div>

            <div className="col-span-2 flex items-center justify-between gap-4 mt-2 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
              <div className="flex-1">
                <Label className="mb-1 block text-slate-700 dark:text-slate-300">Index Render Hàng</Label>
                <Input type="number" value={currentSlot.sortOrder} onChange={e => setCurrentSlot({...currentSlot, sortOrder: Number(e.target.value)})} placeholder="0 là đầu bảng" className="bg-white dark:bg-slate-900 w-full" />
              </div>
              <div className="flex items-center space-x-3 mt-4 px-4 cursor-pointer">
                <Switch id="is-required" checked={currentSlot.isRequired !== false} onCheckedChange={checked => setCurrentSlot({...currentSlot, isRequired: checked})} className="data-[state=checked]:bg-red-500" />
                <Label htmlFor="is-required" className="font-bold text-slate-800 dark:text-slate-200 uppercase text-sm bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2 py-1 rounded cursor-pointer">Bắt Buộc Chọn</Label>
              </div>
            </div>

            {/* Multi-Select Category (Checkboxes) */}
            <div className="col-span-2 mt-2">
              <div className="flex items-center justify-between mb-2">
                <Label className="text-slate-700 dark:text-slate-300 font-bold">Cho phép Categories (Danh mục kho)</Label>
                <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-normal">{currentSlot.categories?.length || 0} Đã Tick</Badge>
              </div>
              <div className="max-h-52 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl p-3 bg-slate-50 dark:bg-slate-800/50 shadow-inner grid grid-cols-1 sm:grid-cols-2 gap-2">
                {categoriesList.map(c => {
                  const isChecked = currentSlot.categories?.some(sc => sc.id === c.id) || false;
                  return (
                    <Label key={c.id} className={`flex items-center space-x-3 py-2 px-3 rounded-lg cursor-pointer transition-colors border ${isChecked ? 'bg-white dark:bg-slate-700 border-blue-200 dark:border-blue-900/50 shadow-sm' : 'hover:bg-slate-100 dark:hover:bg-slate-800 border-transparent hover:border-slate-200 dark:hover:border-slate-700'}`}>
                      <Checkbox 
                        checked={isChecked}
                        onCheckedChange={(checked) => {
                          const newCats = checked 
                            ? [...(currentSlot.categories || []), { id: c.id, slug: c.slug, name: c.name }]
                            : (currentSlot.categories || []).filter(sc => sc.id !== c.id);
                          setCurrentSlot({...currentSlot, categories: newCats});
                        }}
                      />
                      <span className={`text-sm font-semibold truncate leading-none ${isChecked ? 'text-blue-700 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'}`}>{c.name}</span>
                    </Label>
                  );
                })}
                {categoriesList.length === 0 && <p className="text-sm text-slate-500 italic p-2 col-span-2">Đang tải / Không có danh mục...</p>}
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="ghost" onClick={() => setIsSlotModalOpen(false)}>Quay Lại</Button>
            <Button onClick={() => saveSlotMutation.mutate(currentSlot)} className="bg-emerald-600 text-white hover:bg-emerald-700 px-6 font-bold shadow-md">Lưu Thiết Lập</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
