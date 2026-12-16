'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  ShoppingBag, 
  Building2, 
  Calendar, 
  MapPin, 
  Plus, 
  Package, 
  Clock, 
  Layers, 
  History, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight,
  X,
  FileText,
  Trash2,
  Pencil,
  Split,
  ArrowRight,
  RotateCcw,
  CheckCircle,
  HelpCircle,
  PackageCheck,
  PackagePlus,
  Ship,
  ExternalLink,
  Anchor
} from 'lucide-react';
import { dataStore } from '@/lib/dataStore';
import { PurchaseOrder, PurchaseOrderItem, Receipt, BalanceResolution, ItemStatus } from '@/types';
import { formatWeight, formatCurrency, formatDate, getStatusBadgeClass } from '@/lib/utils';
import { AddReceiptModal } from '@/components/AddReceiptModal';
import { EditReceiptModal } from '@/components/EditReceiptModal';
import { useAuth } from '@/context/AuthContext';

export default function PurchaseOrderDetailClient({ id: propId }: { id?: string }) {
  const { isViewer, canEdit, isAdmin } = useAuth();
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawId = propId || (params?.id as string) || '';
  const searchId = searchParams?.get('po') || searchParams?.get('id') || '';
  const id = (rawId === '[id]' || !rawId) ? searchId : rawId;
  const [mounted, setMounted] = useState(false);

  const [po, setPo] = useState<PurchaseOrder | null>(null);
  const [selectedItem, setSelectedItem] = useState<PurchaseOrderItem | null>(null);
  const [isAddReceiptOpen, setIsAddReceiptOpen] = useState(false);
  const [targetItemId, setTargetItemId] = useState<string | undefined>(undefined);
  const [dataVersion, setDataVersion] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Edit / Delete Individual Receipt State
  const [editingReceipt, setEditingReceipt] = useState<Receipt | null>(null);
  const [deletingReceipt, setDeletingReceipt] = useState<Receipt | null>(null);

  const handleDeleteReceipt = (receipt: Receipt) => {
    try {
      dataStore.deleteReceipt(receipt.id);
      setDeletingReceipt(null);
      setDataVersion(v => v + 1);
    } catch (err: any) {
      alert(err.message || 'Failed to delete receipt');
    }
  };

const STANDARD_PAYMENT_TERMS = [
  'DP at sight',
  'CAD (Cash Against Documents)',
  'LC at sight',
  'LC 30 Days from BL Date',
  'LC 60 Days from BL Date',
  'LC 90 Days from BL Date',
  'LC 120 Days from BL Date',
  'LC 180 Days from BL Date',
  'DA 60 Days from BL Date',
  'DA 90 Days from BL Date',
  '100% Advance TT',
  '10% Advance, Balance DP against BL',
  '10% Deposit & 90% TT against BL',
  '20% Advance, Balance CAD',
  'Bank assignment 90 days after invoice',
  'Open Account 30 days',
  'Net 30 days',
  'Net 60 days',
  'Custom...'
];

const STANDARD_SURFACE_CONDITIONS = [
  'BLACK ROLLED',
  'BRIGHT / PEELED',
  'MACHINED / TURNED',
  'GROUND',
  'ROUGH TURNED',
  'HOT ROLLED',
  'COLD DRAWN',
  'FORGED',
  'AS CAST',
  'MILLED'
];

const STANDARD_ORIGINS = [
  'Germany',
  'China',
  'Japan',
  'South Korea',
  'Italy',
  'Taiwan',
  'India',
  'Sweden',
  'Austria',
  'Buderus',
  'Kind & Co',
  'Dillinger',
  'Groditz',
  'Dongbei',
  'Baosteel',
  'Fushun'
];

  // Resolve Balance Modal State
  const [isResolveOpen, setIsResolveOpen] = useState(false);
  const [resolvingItem, setResolvingItem] = useState<PurchaseOrderItem | null>(null);
  const [resolveOption, setResolveOption] = useState<'CARRY_FORWARD' | 'WAIVED'>('CARRY_FORWARD');
  const [cfQty, setCfQty] = useState('');
  const [waivedQty, setWaivedQty] = useState('');
  const [resolveReason, setResolveReason] = useState('Supplier production shortage accepted');
  const [resolveRemarks, setResolveRemarks] = useState('');
  const [resolveExpDate, setResolveExpDate] = useState('');
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [isSubmittingResolve, setIsSubmittingResolve] = useState(false);

  // Shipment Details Modal State (Ready to Ship -> In Transit)
  const [shippingItem, setShippingItem] = useState<PurchaseOrderItem | null>(null);
  const [shipmentDate, setShipmentDate] = useState('');
  const [etaSeaport, setEtaSeaport] = useState('');
  const [heatNo, setHeatNo] = useState('');
  const [sims, setSims] = useState('');
  const [shipDeliveryTerms, setShipDeliveryTerms] = useState('FOB');
  const [shipPaymentTerms, setShipPaymentTerms] = useState('DP at sight');
  const [isShipCustomPaymentTerms, setIsShipCustomPaymentTerms] = useState(false);
  const [shipPort, setShipPort] = useState('N.S.');
  const [shipContainerNo, setShipContainerNo] = useState('');
  const [shipPortOfLoading, setShipPortOfLoading] = useState('');
  const [shipForwarderName, setShipForwarderName] = useState('');
  const [shipInvoiceNumber, setShipInvoiceNumber] = useState('');
  const [shipInvoiceDate, setShipInvoiceDate] = useState('');
  const [shipInvoiceAmount, setShipInvoiceAmount] = useState('');
  const [shipContainerType, setShipContainerType] = useState('20ft');
  const [shipContainerCount, setShipContainerCount] = useState('1');
  const [shipHsnCode, setShipHsnCode] = useState('');
  const [isSubmittingShipment, setIsSubmittingShipment] = useState(false);
  const [shipmentError, setShipmentError] = useState<string | null>(null);

  // Single Item Edit State
  const [isEditItemOpen, setIsEditItemOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PurchaseOrderItem | null>(null);
  const [editItemGrade, setEditItemGrade] = useState('');
  const [editItemGradeDoc, setEditItemGradeDoc] = useState('');
  const [editItemSection, setEditItemSection] = useState('Plate');
  const [editItemDia, setEditItemDia] = useState('');
  const [editItemThickness, setEditItemThickness] = useState('');
  const [editItemLength, setEditItemLength] = useState('');
  const [editItemTreatment, setEditItemTreatment] = useState('');
  const [editItemCondition, setEditItemCondition] = useState('');
  const [editItemQty, setEditItemQty] = useState('');
  const [editItemPrice, setEditItemPrice] = useState('');
  const [editItemCurrency, setEditItemCurrency] = useState('USD');
  const [editItemLot, setEditItemLot] = useState('');
  const [editItemContainer, setEditItemContainer] = useState('');
  const [editItemPOL, setEditItemPOL] = useState('');
  const [editItemDestPort, setEditItemDestPort] = useState('N.S.');
  const [editItemDeliveryTerms, setEditItemDeliveryTerms] = useState('FOB');
  const [editItemPaymentTerms, setEditItemPaymentTerms] = useState('DP at sight');
  const [editItemHeatNo, setEditItemHeatNo] = useState('');
  const [editItemSims, setEditItemSims] = useState('');
  const [editItemHsnCode, setEditItemHsnCode] = useState('');
  const [editItemPieces, setEditItemPieces] = useState('');
  const [editItemExpDelivery, setEditItemExpDelivery] = useState('');
  const [editItemRemarks, setEditItemRemarks] = useState('');
  const [editItemStatus, setEditItemStatus] = useState<ItemStatus>('Open');
  const [editItemError, setEditItemError] = useState<string | null>(null);

  // Receive Cargo Modal State (In Transit -> Received)
  const [receivingItem, setReceivingItem] = useState<PurchaseOrderItem | null>(null);
  const [receiveDate, setReceiveDate] = useState('');
  const [receiveLocation, setReceiveLocation] = useState('Nhava Sheva Warehouse');
  const [isSubmittingReceive, setIsSubmittingReceive] = useState(false);
  const [receiveError, setReceiveError] = useState<string | null>(null);

  // Edit PO Modal State
  const [isEditPoOpen, setIsEditPoOpen] = useState(false);
  const [editOrderDate, setEditOrderDate] = useState('');
  const [editSupplierName, setEditSupplierName] = useState('');
  const [editCustomer, setEditCustomer] = useState('');
  const [editReferencePerson, setEditReferencePerson] = useState('');
  const [editOrigin, setEditOrigin] = useState('');
  const [editCommission, setEditCommission] = useState('');
  const [editCurrency, setEditCurrency] = useState('USD');
  const [editDestination, setEditDestination] = useState('');
  const [editDeliveryTerms, setEditDeliveryTerms] = useState('FOB');
  const [editPaymentTerms, setEditPaymentTerms] = useState('');
  const [isEditCustomPaymentTerms, setIsEditCustomPaymentTerms] = useState(false);
  const [editOcNumber, setEditOcNumber] = useState('');
  const [editOcDate, setEditOcDate] = useState('');
  const [editExpDelivery, setEditExpDelivery] = useState('');
  const [editStatus, setEditStatus] = useState<PurchaseOrder['status']>('Open');
  const [editRemarks, setEditRemarks] = useState('');

  // Add Item to existing PO Modal State
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [itemGrade, setItemGrade] = useState('1.2311');
  const [itemGradeDoc, setItemGradeDoc] = useState('');
  const [itemSection, setItemSection] = useState('Plate');
  const [itemDiaW, setItemDiaW] = useState('');
  const [itemThk, setItemThk] = useState('');
  const [itemLen, setItemLen] = useState('');
  const [itemTreatment, setItemTreatment] = useState('Annealed');
  const [itemCondition, setItemCondition] = useState('BLACK ROLLED');
  const [itemLotNo, setItemLotNo] = useState('');
  const [itemQty, setItemQty] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemExpDelivery, setItemExpDelivery] = useState('');

  // Multi-item Selection & Bulk Receipt State
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [isBulkReceiptOpen, setIsBulkReceiptOpen] = useState(false);
  const [bulkLotNumber, setBulkLotNumber] = useState('');
  const [bulkInvoiceNumber, setBulkInvoiceNumber] = useState('');
  const [bulkInvoiceDate, setBulkInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [bulkWarehouseLocation, setBulkWarehouseLocation] = useState('Nhava Sheva Warehouse');
  const [bulkRemarks, setBulkRemarks] = useState('');
  const [bulkMode, setBulkMode] = useState<'READY' | 'SHIP' | 'RECEIVE' | 'UPDATE'>('READY');
  const [bulkItemQuantities, setBulkItemQuantities] = useState<Record<string, number>>({});
  const [bulkItemPieces, setBulkItemPieces] = useState<Record<string, number>>({});
  const [bulkItemPrices, setBulkItemPrices] = useState<Record<string, string>>({});
  const [bulkItemHeatNos, setBulkItemHeatNos] = useState<Record<string, string>>({});
  const [bulkItemSims, setBulkItemSims] = useState<Record<string, string>>({});
  const [bulkItemHsnCodes, setBulkItemHsnCodes] = useState<Record<string, string>>({});
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [isSubmittingBulk, setIsSubmittingBulk] = useState(false);

  // Bulk Shipping fields
  const [bulkDateOfShipment, setBulkDateOfShipment] = useState(new Date().toISOString().split('T')[0]);
  const [bulkEtaSeaport, setBulkEtaSeaport] = useState('');
  const [bulkHeatNo, setBulkHeatNo] = useState('');
  const [bulkSims, setBulkSims] = useState('');
  const [bulkHsnCode, setBulkHsnCode] = useState('');
  const [bulkDeliveryTerms, setBulkDeliveryTerms] = useState('FOB');
  const [bulkPaymentTerms, setBulkPaymentTerms] = useState('DP at sight');
  const [bulkDischargePort, setBulkDischargePort] = useState('N.S.');
  const [bulkContainerNo, setBulkContainerNo] = useState('');
  const [bulkPortOfLoading, setBulkPortOfLoading] = useState('');
  const [bulkForwarderName, setBulkForwarderName] = useState('');
  const [bulkInvoiceAmount, setBulkInvoiceAmount] = useState('');
  const [bulkContainerType, setBulkContainerType] = useState('20ft');
  const [bulkContainerCount, setBulkContainerCount] = useState('1');

  // Persistent in-memory cache of previously entered bulk action values per PO
  const savedBulkValues = useRef<Record<string, {
    lotNumber?: string;
    invoiceNumber?: string;
    invoiceDate?: string;
    warehouseLocation?: string;
    remarks?: string;
    dateOfShipment?: string;
    etaSeaport?: string;
    dischargePort?: string;
    deliveryTerms?: string;
    paymentTerms?: string;
    heatNo?: string;
    sims?: string;
    hsnCode?: string;
    containerNo?: string;
    portOfLoading?: string;
    forwarderName?: string;
    invoiceAmount?: string;
    containerType?: string;
    containerCount?: string;
  }>>({});

  const updateSavedBulkValues = (fields: Partial<{
    lotNumber: string;
    invoiceNumber: string;
    invoiceDate: string;
    warehouseLocation: string;
    remarks: string;
    dateOfShipment: string;
    etaSeaport: string;
    dischargePort: string;
    deliveryTerms: string;
    paymentTerms: string;
    heatNo: string;
    sims: string;
    hsnCode: string;
    containerNo: string;
    portOfLoading: string;
    forwarderName: string;
    invoiceAmount: string;
    containerType: string;
    containerCount: string;
  }>) => {
    if (!po) return;
    savedBulkValues.current[po.id] = {
      ...(savedBulkValues.current[po.id] || {}),
      ...fields
    };
  };

  const toggleSelectItem = (itemId: string) => {
    setSelectedItemIds(prev => 
      prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
    );
  };

  const toggleSelectAll = () => {
    if (!po?.items) return;
    if (selectedItemIds.length === po.items.length) {
      setSelectedItemIds([]);
    } else {
      setSelectedItemIds(po.items.map(i => i.id));
    }
  };

  const handleOpenBulkAction = (mode?: 'READY' | 'SHIP' | 'RECEIVE' | 'UPDATE') => {
    if (selectedItemIds.length === 0 || !po) return;

    // Smart default mode based on selected items' stage
    let targetMode: 'READY' | 'SHIP' | 'RECEIVE' | 'UPDATE' = mode || 'READY';
    const selectedItems = po.items?.filter(i => selectedItemIds.includes(i.id)) || [];
    if (!mode) {
      const hasOpen = selectedItems.some(i => i.status === 'Open' || !i.status);
      const hasReady = selectedItems.some(i => i.status === 'Ready to Ship');
      const hasTransit = selectedItems.some(i => i.status === 'In Transit');

      if (hasTransit && !hasReady && !hasOpen) {
        targetMode = 'RECEIVE';
      } else if (hasReady && !hasOpen) {
        targetMode = 'SHIP';
      } else {
        targetMode = 'READY';
      }
    }

    setBulkMode(targetMode);
    setBulkError(null);

    // Retrieve saved values for this PO
    const saved = savedBulkValues.current[po.id] || {};

    // 1. Resolve Lot Number
    const allPoReceipts = (po.items || []).flatMap(i => i.receipts || []);
    const existingItemLot = selectedItems.find(i => i.lot_number?.trim())?.lot_number?.trim();
    const existingReceiptLot = selectedItems.find(i => i.receipts?.some(r => r.lot_number?.trim()))?.receipts?.find(r => r.lot_number?.trim())?.lot_number?.trim();
    const poItemLot = po.items?.find(i => i.lot_number?.trim())?.lot_number?.trim();
    const poReceiptLot = allPoReceipts.find(r => r.lot_number?.trim())?.lot_number?.trim();
    const defaultLot = `LOT-${po.po_number}-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`;
    const lotToUse = existingItemLot || existingReceiptLot || saved.lotNumber?.trim() || poItemLot || poReceiptLot || defaultLot;
    setBulkLotNumber(lotToUse);

    // 2. Resolve Commercial Invoice
    const existingItemInvoice = selectedItems.find(i => i.receipts?.some(r => r.supplier_invoice_number?.trim()))?.receipts?.find(r => r.supplier_invoice_number?.trim())?.supplier_invoice_number?.trim();
    const poReceiptInvoice = allPoReceipts.find(r => r.supplier_invoice_number?.trim())?.supplier_invoice_number?.trim();
    const invoiceToUse = existingItemInvoice || saved.invoiceNumber?.trim() || poReceiptInvoice || '';
    setBulkInvoiceNumber(invoiceToUse);

    // 3. Resolve Invoice / Receipt Date
    const todayStr = new Date().toISOString().split('T')[0];
    const existingItemDate = selectedItems.find(i => i.receipts?.some(r => r.supplier_invoice_date))?.receipts?.find(r => r.supplier_invoice_date)?.supplier_invoice_date;
    const poReceiptDate = allPoReceipts.find(r => r.supplier_invoice_date)?.supplier_invoice_date;
    const invoiceDateToUse = existingItemDate || saved.invoiceDate || poReceiptDate || todayStr;
    setBulkInvoiceDate(invoiceDateToUse);

    // 4. Resolve Warehouse Location
    const existingLocation = selectedItems.find(i => i.receipts?.some(r => r.warehouse_location?.trim()))?.receipts?.find(r => r.warehouse_location?.trim())?.warehouse_location?.trim();
    const locationToUse = existingLocation || saved.warehouseLocation?.trim() || 'Nhava Sheva Warehouse';
    setBulkWarehouseLocation(locationToUse);

    // 5. Resolve Remarks
    const existingRemarks = selectedItems.find(i => i.receipts?.some(r => r.remarks?.trim()))?.receipts?.find(r => r.remarks?.trim())?.remarks?.trim();
    const remarksToUse = existingRemarks || saved.remarks || '';
    setBulkRemarks(remarksToUse);

    // 6. Resolve Date of Shipment
    const existingShipDate = selectedItems.find(i => i.date_of_shipment?.trim())?.date_of_shipment?.trim();
    const poShipDate = po.items?.find(i => i.date_of_shipment?.trim())?.date_of_shipment?.trim();
    const shipDateToUse = existingShipDate || saved.dateOfShipment || poShipDate || todayStr;
    setBulkDateOfShipment(shipDateToUse);

    // 7. Resolve ETA Seaport
    const d = new Date();
    d.setDate(d.getDate() + 30);
    const defaultEta = d.toISOString().split('T')[0];
    const existingEta = selectedItems.find(i => i.eta_seaport?.trim())?.eta_seaport?.trim();
    const poEta = po.items?.find(i => i.eta_seaport?.trim())?.eta_seaport?.trim();
    const etaToUse = existingEta || saved.etaSeaport || poEta || po.expected_delivery_date || defaultEta;
    setBulkEtaSeaport(etaToUse);

    // 8. Heat No & SIMS
    const existingHeat = selectedItems.find(i => i.heat_no?.trim())?.heat_no?.trim();
    const poHeat = po.items?.find(i => i.heat_no?.trim())?.heat_no?.trim();
    const heatToUse = existingHeat || saved.heatNo || poHeat || '';
    setBulkHeatNo(heatToUse);

    const existingSims = selectedItems.find(i => i.sims?.trim())?.sims?.trim();
    const poSims = po.items?.find(i => i.sims?.trim())?.sims?.trim();
    const simsToUse = existingSims || saved.sims || poSims || '';
    setBulkSims(simsToUse);

    const existingHsn = selectedItems.find(i => i.hsn_code?.trim())?.hsn_code?.trim();
    const poHsn = po.items?.find(i => i.hsn_code?.trim())?.hsn_code?.trim();
    const hsnToUse = existingHsn || saved.hsnCode || poHsn || '';
    setBulkHsnCode(hsnToUse);

    // 9. Delivery & Payment Terms, Discharge Port
    const existingDelivTerms = selectedItems.find(i => i.delivery_terms?.trim())?.delivery_terms?.trim();
    const delivTermsToUse = existingDelivTerms || saved.deliveryTerms || po.delivery_terms || 'FOB';
    setBulkDeliveryTerms(delivTermsToUse);

    const existingPayTerms = selectedItems.find(i => i.payment_terms?.trim())?.payment_terms?.trim();
    const payTermsToUse = existingPayTerms || saved.paymentTerms || po.payment_terms || 'DP at sight';
    setBulkPaymentTerms(payTermsToUse);

    const existingPort = selectedItems.find(i => i.destination_port?.trim())?.destination_port?.trim();
    const portToUse = existingPort || saved.dischargePort || po.destination || 'N.S.';
    setBulkDischargePort(portToUse);

    // 10. Container No & Port of Loading
    const existingContainer = selectedItems.find(i => i.container_no?.trim())?.container_no?.trim()
      || selectedItems.find(i => i.receipts?.some(r => r.container_no?.trim()))?.receipts?.find(r => r.container_no?.trim())?.container_no?.trim();
    const poContainer = po.items?.find(i => i.container_no?.trim())?.container_no?.trim();
    const containerToUse = existingContainer || saved.containerNo || poContainer || '';
    setBulkContainerNo(containerToUse);

    const existingPol = selectedItems.find(i => i.port_of_loading?.trim())?.port_of_loading?.trim()
      || selectedItems.find(i => i.receipts?.some(r => r.port_of_loading?.trim()))?.receipts?.find(r => r.port_of_loading?.trim())?.port_of_loading?.trim();
    const poPol = po.items?.find(i => i.port_of_loading?.trim())?.port_of_loading?.trim();
    const polToUse = existingPol || saved.portOfLoading || poPol || '';
    setBulkPortOfLoading(polToUse);

    // 11. Resolve Invoice Amount
    const existingAmount = selectedItems.find(i => i.invoice_amount && Number(i.invoice_amount) > 0)?.invoice_amount;
    const defaultSum = selectedItems.reduce((acc, it) => {
      const q = (it.actionable_pending_qty ?? it.balance_quantity ?? it.ordered_quantity) || 0;
      const p = it.purchase_price || 0;
      return acc + (q * p);
    }, 0);
    const amountToUse = saved.invoiceAmount || (existingAmount ? String(existingAmount) : (defaultSum > 0 ? String(defaultSum) : ''));
    setBulkInvoiceAmount(amountToUse);

    // Store in cache for this PO
    savedBulkValues.current[po.id] = {
      lotNumber: lotToUse,
      invoiceNumber: invoiceToUse,
      invoiceDate: invoiceDateToUse,
      warehouseLocation: locationToUse,
      remarks: remarksToUse,
      dateOfShipment: shipDateToUse,
      etaSeaport: etaToUse,
      dischargePort: portToUse,
      deliveryTerms: delivTermsToUse,
      paymentTerms: payTermsToUse,
      heatNo: heatToUse,
      sims: simsToUse,
      hsnCode: hsnToUse,
      containerNo: containerToUse,
      portOfLoading: polToUse,
      invoiceAmount: amountToUse,
    };

    // Auto-fill item quantities, pieces, prices, item-wise heat numbers, sims, and hsn codes
    const qtys: Record<string, number> = {};
    const pcs: Record<string, number> = {};
    const itemPrices: Record<string, string> = {};
    const itemHeatNos: Record<string, string> = {};
    const itemSims: Record<string, string> = {};
    const itemHsnCodes: Record<string, string> = {};
    for (const itemId of selectedItemIds) {
      const it = po.items?.find(i => i.id === itemId);
      if (it) {
        const effectiveOrd = (Number(it.ordered_quantity) || it.ready_quantity || it.received_quantity || 0);
        const fillQty = (it.actionable_pending_qty ?? it.balance_quantity ?? effectiveOrd);
        qtys[itemId] = fillQty > 0 ? fillQty : (effectiveOrd || 0);
        pcs[itemId] = Number(it.pieces) || 1;
        itemPrices[itemId] = it.purchase_price && Number(it.purchase_price) > 0 ? String(it.purchase_price) : '';
        itemHeatNos[itemId] = it.heat_no || heatToUse || '';
        itemSims[itemId] = it.sims || simsToUse || 'Not Required';
        itemHsnCodes[itemId] = it.hsn_code || hsnToUse || '';
      }
    }
    setBulkItemQuantities(qtys);
    setBulkItemPieces(pcs);
    setBulkItemPrices(itemPrices);
    setBulkItemHeatNos(itemHeatNos);
    setBulkItemSims(itemSims);
    setBulkItemHsnCodes(itemHsnCodes);
    setIsBulkReceiptOpen(true);
  };

  const handleOpenBulkReceipt = handleOpenBulkAction;

  const handleSubmitBulkReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!po) return;
    setBulkError(null);

    if (bulkMode === 'READY') {
      if (!bulkLotNumber.trim()) {
        setBulkError('Please enter a Lot Number.');
        return;
      }
    }

    if (bulkMode === 'SHIP') {
      if (!bulkDateOfShipment) {
        setBulkError('Please enter Date of Shipment.');
        return;
      }
      if (!bulkEtaSeaport) {
        setBulkError('Please enter ETA (sea port).');
        return;
      }
      if (!bulkPortOfLoading?.trim()) {
        setBulkError('Please enter Port of Load (POL).');
        return;
      }
      if (!bulkInvoiceNumber?.trim()) {
        setBulkError('Please enter Supplier Commercial Invoice.');
        return;
      }
      if (!bulkInvoiceDate) {
        setBulkError('Please enter Supplier Invoice Date.');
        return;
      }
      const invAmt = parseFloat(bulkInvoiceAmount);
      if (!bulkInvoiceAmount || isNaN(invAmt) || invAmt <= 0) {
        setBulkError('Please enter a valid Invoice Amount.');
        return;
      }
    }

    try {
      setIsSubmittingBulk(true);

      // Always persist current inputs to memory cache for this PO
      updateSavedBulkValues({
        lotNumber: bulkLotNumber.trim(),
        invoiceNumber: bulkInvoiceNumber.trim(),
        invoiceDate: bulkInvoiceDate,
        warehouseLocation: bulkWarehouseLocation.trim(),
        remarks: bulkRemarks.trim(),
        dateOfShipment: bulkDateOfShipment,
        etaSeaport: bulkEtaSeaport,
        dischargePort: bulkDischargePort,
        deliveryTerms: bulkDeliveryTerms,
        paymentTerms: bulkPaymentTerms,
        heatNo: bulkHeatNo.trim(),
        sims: bulkSims.trim(),
        hsnCode: bulkHsnCode.trim(),
        containerNo: bulkContainerNo.trim(),
        portOfLoading: bulkPortOfLoading.trim(),
        invoiceAmount: bulkInvoiceAmount.trim(),
      });

      if (bulkMode === 'READY') {
        dataStore.addBulkReceipt({
          poIdOrNumber: po.id,
          itemIds: selectedItemIds,
          lotNumber: bulkLotNumber.trim(),
          supplierInvoice: '',
          supplierInvoiceDate: undefined,
          receiptDate: new Date().toISOString().split('T')[0],
          warehouseLocation: undefined,
          remarks: bulkRemarks.trim() || undefined,
          containerNo: bulkContainerNo.trim() || undefined,
          portOfLoading: bulkPortOfLoading.trim() || undefined,
          itemQuantities: bulkItemQuantities,
          itemPieces: bulkItemPieces
        });
      } else if (bulkMode === 'SHIP') {
        for (const itemId of selectedItemIds) {
          dataStore.markItemShipped({
            poIdOrNumber: po.id,
            itemId,
            lotNumber: bulkLotNumber.trim() || undefined,
            dateOfShipment: bulkDateOfShipment,
            etaSeaport: bulkEtaSeaport,
            heatNo: bulkItemHeatNos[itemId]?.trim() || bulkHeatNo.trim() || undefined,
            sims: bulkSims.trim() || undefined,
            hsnCode: bulkItemHsnCodes[itemId]?.trim() || bulkHsnCode.trim() || undefined,
            deliveryTerms: bulkDeliveryTerms,
            paymentTerms: bulkPaymentTerms,
            port: bulkDischargePort,
            containerNo: bulkContainerNo.trim() || undefined,
            portOfLoading: bulkPortOfLoading.trim() || undefined,
            forwarderName: bulkForwarderName.trim() || undefined,
            supplierInvoice: bulkInvoiceNumber.trim() || undefined,
            supplierInvoiceDate: bulkInvoiceDate || undefined,
            invoiceAmount: bulkInvoiceAmount ? parseFloat(bulkInvoiceAmount) : undefined,
            containerType: bulkContainerType,
            containerCount: parseInt(bulkContainerCount) || 1
          });
        }
      } else if (bulkMode === 'RECEIVE') {
        for (const itemId of selectedItemIds) {
          dataStore.markItemReceived({
            poIdOrNumber: po.id,
            itemId,
            receiptDate: bulkInvoiceDate,
            warehouseLocation: bulkWarehouseLocation.trim() || undefined
          });
        }
      } else {
        const parsedPrices: Record<string, number> = {};
        for (const itemId of selectedItemIds) {
          const raw = bulkItemPrices[itemId];
          if (raw !== undefined && raw.trim() !== '') {
            const p = parseFloat(raw);
            if (!isNaN(p) && p >= 0) {
              parsedPrices[itemId] = p;
            }
          }
        }
        dataStore.updateBulkItemReceipts({
          poIdOrNumber: po.id,
          itemIds: selectedItemIds,
          lotNumber: bulkLotNumber.trim() || undefined,
          supplierInvoice: bulkInvoiceNumber.trim() || undefined,
          supplierInvoiceDate: bulkInvoiceNumber.trim() ? bulkInvoiceDate : undefined,
          itemPrices: Object.keys(parsedPrices).length > 0 ? parsedPrices : undefined,
        });
      }

      setIsSubmittingBulk(false);
      setIsBulkReceiptOpen(false);
      setSelectedItemIds([]);
      loadData();
      setDataVersion(v => v + 1);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('app:data-updated'));
      }
    } catch (err: any) {
      setIsSubmittingBulk(false);
      setBulkError(err.message || 'Failed to process bulk action.');
    }
  };

  const loadData = () => {
    if (id) {
      const found = dataStore.getPurchaseOrderById(id);
      if (found) {
        setPo(JSON.parse(JSON.stringify(found)));
        // If an item was selected, refresh its reference
        if (selectedItem) {
          const freshItem = found.items?.find(i => i.id === selectedItem.id);
          if (freshItem) setSelectedItem(freshItem);
        }
      }
    }
  };

  useEffect(() => {
    setMounted(true);
    loadData();
  }, [id, dataVersion]);

  useEffect(() => {
    const handleUpdate = () => setDataVersion(v => v + 1);
    window.addEventListener('app:data-updated', handleUpdate);
    return () => window.removeEventListener('app:data-updated', handleUpdate);
  }, []);

  if (!po) {
    return (
      <div className="p-12 text-center max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800">
            {mounted ? 'Purchase Order Not Found' : 'Loading Purchase Order...'}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {mounted 
              ? (id ? `No purchase order matches "${id}". It may have been removed or not created yet.` : 'No Purchase Order was specified.')
              : 'Retrieving order details and material specifications...'}
          </p>
        </div>
        <Link 
          href="/purchasing/purchase-orders" 
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 shadow-sm transition-all"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return to Purchase Orders
        </Link>
      </div>
    );
  }

  const suppliers = dataStore.getSuppliers();
  const customers = dataStore.getCustomers();

  const handleOpenReceiptForItem = (itemId: string) => {
    setSelectedItemIds([itemId]);
    handleOpenBulkAction('READY');
  };

  const handleOpenEditItem = (item: PurchaseOrderItem) => {
    setEditingItem(item);
    setEditItemGrade(item.grade_code || '');
    setEditItemGradeDoc(item.grade_doc || '');
    setEditItemSection(item.section_name || 'Plate');
    setEditItemDia(item.diameter_width !== null && item.diameter_width !== undefined ? String(item.diameter_width) : '');
    setEditItemThickness(item.thickness !== null && item.thickness !== undefined ? String(item.thickness) : '');
    setEditItemLength(item.length !== null && item.length !== undefined ? String(item.length) : '');
    setEditItemTreatment(item.treatment || '');
    setEditItemCondition(item.condition_name || '');
    setEditItemQty(String(item.ordered_quantity || 0));
    setEditItemPrice(String(item.purchase_price || 0));
    setEditItemCurrency(item.currency || po?.currency || 'USD');
    setEditItemLot(item.lot_number || '');
    setEditItemContainer(item.container_no || '');
    setEditItemPOL(item.port_of_loading || '');
    setEditItemDestPort(item.destination_port || po?.destination || 'N.S.');
    setEditItemDeliveryTerms(item.delivery_terms || po?.delivery_terms || 'FOB');
    setEditItemPaymentTerms(item.payment_terms || po?.payment_terms || 'DP at sight');
    setEditItemHeatNo(item.heat_no || '');
    setEditItemSims(item.sims || '');
    setEditItemHsnCode(item.hsn_code || '');
    setEditItemPieces(item.pieces ? String(item.pieces) : '1');
    setEditItemExpDelivery(item.expected_delivery_date || '');
    setEditItemRemarks(item.remarks || '');
    setEditItemStatus(item.status || 'Open');
    setEditItemError(null);
    setIsEditItemOpen(true);
  };

  const handleSaveItemEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!po || !editingItem) return;

    if (!editItemGrade.trim()) {
      setEditItemError('Please enter a steel grade.');
      return;
    }
    const numQty = parseFloat(editItemQty) || 0;
    if (numQty <= 0) {
      setEditItemError('Ordered quantity must be greater than 0 KG.');
      return;
    }

    try {
      const updated = dataStore.updatePurchaseOrderItem(po.id, editingItem.id, {
        grade_code: editItemGrade.trim(),
        grade_doc: editItemGradeDoc.trim() || null,
        section_name: editItemSection,
        diameter_width: editItemDia ? parseFloat(editItemDia) : null,
        thickness: editItemThickness ? parseFloat(editItemThickness) : null,
        length: editItemLength ? parseFloat(editItemLength) : null,
        treatment: editItemTreatment.trim() || null,
        condition_name: editItemCondition.trim() || null,
        ordered_quantity: numQty,
        purchase_price: parseFloat(editItemPrice) || 0,
        currency: editItemCurrency,
        lot_number: editItemLot.trim() || null,
        container_no: editItemContainer.trim() || null,
        port_of_loading: editItemPOL.trim() || null,
        destination_port: editItemDestPort,
        delivery_terms: editItemDeliveryTerms,
        payment_terms: editItemPaymentTerms,
        heat_no: editItemHeatNo.trim() || null,
        sims: editItemSims.trim() || null,
        hsn_code: editItemHsnCode.trim() || null,
        pieces: editItemPieces ? parseInt(editItemPieces, 10) : null,
        expected_delivery_date: editItemExpDelivery || null,
        status: editItemStatus,
        remarks: editItemRemarks.trim() || null
      });

      if (selectedItem?.id === editingItem.id) {
        setSelectedItem(updated);
      }

      setIsEditItemOpen(false);
      setEditingItem(null);
      loadData();
      setDataVersion(v => v + 1);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('app:data-updated'));
      }
    } catch (err: any) {
      setEditItemError(err.message || 'Failed to update line item.');
    }
  };

  const handleOpenShipmentModal = (item: PurchaseOrderItem) => {
    setShippingItem(item);
    setShipmentError(null);
    const today = new Date().toISOString().split('T')[0];
    setShipmentDate(item.date_of_shipment || today);

    // Default ETA ~ 30 days from today or PO expected delivery
    let defaultEta = item.eta_seaport || po?.expected_delivery_date || '';
    if (!defaultEta) {
      const d = new Date();
      d.setDate(d.getDate() + 30);
      defaultEta = d.toISOString().split('T')[0];
    }
    setEtaSeaport(defaultEta);
    setHeatNo(item.heat_no || '');
    setSims(item.sims || '');
    setShipHsnCode(item.hsn_code || '');
    setShipDeliveryTerms(item.delivery_terms || po?.delivery_terms || 'FOB');
    const pTerms = item.payment_terms || po?.payment_terms || 'DP at sight';
    setShipPaymentTerms(pTerms);
    setIsShipCustomPaymentTerms(!STANDARD_PAYMENT_TERMS.slice(0, -1).includes(pTerms));
    setShipPort(item.destination_port || po?.destination || 'N.S.');
    setShipContainerNo(item.container_no || '');
    setShipPortOfLoading(item.port_of_loading || po?.items?.find(i => i.port_of_loading?.trim())?.port_of_loading?.trim() || '');
    setShipForwarderName(item.forwarder_name || '');
    setShipInvoiceNumber(item.supplier_invoice || item.receipts?.[0]?.supplier_invoice_number || '');
    setShipInvoiceDate(item.supplier_invoice_date || item.receipts?.[0]?.supplier_invoice_date || '');
    const defaultSingleAmt = (item.actionable_pending_qty ?? item.balance_quantity ?? item.ordered_quantity ?? 0) * (item.purchase_price || 0);
    const singleAmtToUse = item.invoice_amount ? String(item.invoice_amount) : (defaultSingleAmt > 0 ? String(defaultSingleAmt) : '');
    setShipInvoiceAmount(singleAmtToUse);
    setShipContainerType(item.container_type || '20ft');
    setShipContainerCount(String(item.container_count || 1));
  };

  const handleSubmitShipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingItem || !po) return;
    setShipmentError(null);

    if (!shipmentDate) {
      setShipmentError('Please enter Date of Shipment.');
      return;
    }
    if (!etaSeaport) {
      setShipmentError('Please enter ETA (sea port).');
      return;
    }
    if (!shipPortOfLoading?.trim()) {
      setShipmentError('Please enter Port of Load (POL).');
      return;
    }
    if (!shipInvoiceNumber?.trim()) {
      setShipmentError('Please enter Supplier Commercial Invoice.');
      return;
    }
    if (!shipInvoiceDate) {
      setShipmentError('Please enter Supplier Invoice Date.');
      return;
    }
    const invAmt = parseFloat(shipInvoiceAmount);
    if (!shipInvoiceAmount || isNaN(invAmt) || invAmt <= 0) {
      setShipmentError('Please enter a valid Invoice Amount.');
      return;
    }

    try {
      setIsSubmittingShipment(true);
      dataStore.markItemShipped({
        poIdOrNumber: po.id,
        itemId: shippingItem.id,
        dateOfShipment: shipmentDate,
        etaSeaport: etaSeaport,
        heatNo: heatNo.trim() || undefined,
        sims: sims.trim() || undefined,
        hsnCode: shipHsnCode.trim() || undefined,
        deliveryTerms: shipDeliveryTerms,
        paymentTerms: shipPaymentTerms,
        port: shipPort,
        containerNo: shipContainerNo.trim() || undefined,
        portOfLoading: shipPortOfLoading.trim() || undefined,
        forwarderName: shipForwarderName.trim() || undefined,
        supplierInvoice: shipInvoiceNumber.trim() || undefined,
        supplierInvoiceDate: shipInvoiceDate || undefined,
        invoiceAmount: shipInvoiceAmount ? parseFloat(shipInvoiceAmount) : undefined,
        containerType: shipContainerType,
        containerCount: parseInt(shipContainerCount) || 1
      });

      setIsSubmittingShipment(false);
      setShippingItem(null);
      loadData();
      setDataVersion(v => v + 1);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('app:data-updated'));
      }
    } catch (err: any) {
      setIsSubmittingShipment(false);
      setShipmentError(err.message || 'Failed to dispatch shipment.');
    }
  };

  const handleOpenReceiveModal = (item: PurchaseOrderItem) => {
    setReceivingItem(item);
    setReceiveError(null);
    setReceiveDate(new Date().toISOString().split('T')[0]);
    setReceiveLocation(
      (item.destination_port || po?.destination || '').toLowerCase().includes('nhava') ||
      (item.destination_port || po?.destination || '').toLowerCase().includes('n.s')
        ? 'Nhava Sheva Warehouse'
        : 'Main Warehouse'
    );
  };

  const handleSubmitReceive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingItem || !po) return;
    setReceiveError(null);

    try {
      setIsSubmittingReceive(true);
      dataStore.markItemReceived({
        poIdOrNumber: po.id,
        itemId: receivingItem.id,
        receiptDate: receiveDate,
        warehouseLocation: receiveLocation
      });

      setIsSubmittingReceive(false);
      setReceivingItem(null);
      loadData();
      setDataVersion(v => v + 1);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('app:data-updated'));
      }
    } catch (err: any) {
      setIsSubmittingReceive(false);
      setReceiveError(err.message || 'Failed to confirm cargo receipt.');
    }
  };

  const handleOpenEditPO = () => {
    if (!po) return;
    setEditOrderDate(po.order_date ? po.order_date.split('T')[0] : '');
    setEditSupplierName(po.supplier_name || '');
    setEditCustomer(po.customer_name || '');
    setEditReferencePerson(po.reference_person || po.reference || '');
    setEditOrigin(po.origin || po.origin_make_name || '');
    setEditCommission(po.commission !== undefined && po.commission !== null ? String(po.commission) : '');
    setEditCurrency(po.currency || 'USD');
    setEditDestination(po.destination || 'N.S.');
    setEditDeliveryTerms(po.delivery_terms || 'FOB');
    setEditPaymentTerms(po.payment_terms || 'DP at sight');
    setIsEditCustomPaymentTerms(!STANDARD_PAYMENT_TERMS.slice(0, -1).includes(po.payment_terms || ''));
    setEditOcNumber(po.oc_number || '');
    setEditOcDate(po.oc_date ? po.oc_date.split('T')[0] : '');
    setEditExpDelivery(po.expected_delivery_date ? po.expected_delivery_date.split('T')[0] : '');
    setEditStatus(po.status || 'Open');
    setEditRemarks(po.remarks || '');
    setIsEditPoOpen(true);
  };

  const handleSavePOEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!po) return;

    dataStore.updatePurchaseOrder(po.id, {
      order_date: editOrderDate,
      supplier_name: editSupplierName,
      customer_name: editCustomer.trim() || undefined,
      reference_person: editReferencePerson.trim() || undefined,
      reference: editReferencePerson.trim() || undefined,
      origin: editOrigin.trim() || undefined,
      origin_make_name: editOrigin.trim() || undefined,
      commission: editCommission.trim() || undefined,
      currency: editCurrency,
      destination: editDestination,
      delivery_terms: editDeliveryTerms,
      payment_terms: editPaymentTerms,
      oc_number: editOcNumber.trim() || undefined,
      oc_date: editOcDate || undefined,
      expected_delivery_date: editExpDelivery || undefined,
      status: editStatus,
      remarks: editRemarks
    });

    setIsEditPoOpen(false);
    loadData();
    setDataVersion(v => v + 1);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('app:data-updated'));
    }
  };

  const handleDeleteItem = (item: PurchaseOrderItem) => {
    if (!po) return;
    const confirmMsg = `Are you sure you want to delete Item #${item.line_number} (${item.grade_code} - ${formatWeight(item.ordered_quantity)}) from PO ${po.po_number}?\n\nThis will remove the item, its associated receipts, and recalculate PO totals.`;
    if (!window.confirm(confirmMsg)) return;

    dataStore.deletePurchaseOrderItem(po.id, item.id);
    setSelectedItemIds(prev => prev.filter(id => id !== item.id));
    if (selectedItem?.id === item.id) {
      setSelectedItem(null);
    }
    loadData();
    setDataVersion(v => v + 1);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('app:data-updated'));
    }
  };

  const handleBulkDelete = () => {
    if (!po || selectedItemIds.length === 0) return;
    const confirmMsg = `Are you sure you want to delete ${selectedItemIds.length} selected item(s) from PO ${po.po_number}?\n\nThis will remove the items, their associated receipts, and recalculate PO totals.`;
    if (!window.confirm(confirmMsg)) return;

    dataStore.deletePurchaseOrderItemsBulk(po.id, selectedItemIds);
    setSelectedItemIds([]);
    if (selectedItem && selectedItemIds.includes(selectedItem.id)) {
      setSelectedItem(null);
    }
    loadData();
    setDataVersion(v => v + 1);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('app:data-updated'));
    }
  };

  const handleOpenResolveBalance = (item: PurchaseOrderItem, defaultToWaived: boolean = false) => {
    setResolvingItem(item);
    const pending = item.actionable_pending_qty ?? item.balance_quantity ?? Math.max(0, item.ordered_quantity - (item.received_quantity || 0));
    const isShortClose = defaultToWaived || item.status === 'Open';
    setResolveOption(isShortClose ? 'WAIVED' : 'CARRY_FORWARD');
    setCfQty(!isShortClose && pending > 0 ? String(pending) : '');
    setWaivedQty(isShortClose && pending > 0 ? String(pending) : '');
    setResolveReason(isShortClose ? 'Full shortage / Mill unable to supply' : 'Supplier production shortage accepted');
    setResolveRemarks('');
    setResolveExpDate(po.expected_delivery_date ? po.expected_delivery_date.split('T')[0] : '');
    setResolveError(null);
    setIsResolveOpen(true);
  };

  const handleBulkShortClose = () => {
    if (selectedItemIds.length === 0 || !po) return;
    const itemsToClose = (po.items || []).filter(i => 
      selectedItemIds.includes(i.id) && 
      (i.actionable_pending_qty ?? i.balance_quantity ?? Math.max(0, i.ordered_quantity - (i.received_quantity || 0))) > 0
    );
    if (itemsToClose.length === 0) {
      alert('None of the selected items have an open actionable balance to short close.');
      return;
    }
    const confirmMsg = `Are you sure you want to short close ${itemsToClose.length} selected item(s) due to mill shortage / cancellation? This will waive the remaining open balance.`;
    if (!window.confirm(confirmMsg)) return;

    for (const item of itemsToClose) {
      const actionable = item.actionable_pending_qty ?? item.balance_quantity ?? Math.max(0, item.ordered_quantity - (item.received_quantity || 0));
      if (actionable > 0) {
        dataStore.resolveBalance({
          poIdOrNumber: po.id,
          itemId: item.id,
          option: 'WAIVED',
          waivedQty: actionable,
          reason: 'Full shortage / Mill unable to supply',
          remarks: 'Bulk short-closed by operations'
        });
      }
    }
    setSelectedItemIds([]);
    loadData();
    setDataVersion(v => v + 1);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('app:data-updated'));
    }
  };

  const handleSubmitResolveBalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingItem || !po) return;

    const actionable = resolvingItem.actionable_pending_qty ?? resolvingItem.balance_quantity ?? 0;
    const cf = resolveOption === 'CARRY_FORWARD' ? parseFloat(cfQty) || 0 : 0;
    const waived = resolveOption === 'WAIVED' ? parseFloat(waivedQty) || 0 : 0;

    if (cf < 0 || waived < 0) {
      setResolveError('Quantities cannot be negative.');
      return;
    }

    const resolvingQty = resolveOption === 'CARRY_FORWARD' ? cf : waived;
    if (resolvingQty <= 0) {
      setResolveError('Please specify a quantity greater than zero to resolve.');
      return;
    }

    if (resolvingQty > actionable) {
      setResolveError(`Resolved quantity (${resolvingQty} KG) cannot exceed current pending quantity of ${actionable.toLocaleString()} KG.`);
      return;
    }

    setIsSubmittingResolve(true);
    setResolveError(null);

    try {
      dataStore.resolveBalance({
        poIdOrNumber: po.id,
        itemId: resolvingItem.id,
        option: resolveOption,
        carryForwardQty: cf,
        waivedQty: waived,
        reason: resolveReason,
        remarks: resolveRemarks,
        expectedDeliveryDate: resolveExpDate || undefined
      });

      setIsResolveOpen(false);
      loadData();
      setDataVersion(v => v + 1);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('app:data-updated'));
      }
    } catch (err: any) {
      setResolveError(err.message || 'Failed to resolve balance');
    } finally {
      setIsSubmittingResolve(false);
    }
  };

  const handleReverseResolution = (resolutionId: string) => {
    if (!confirm('Are you sure you want to reverse this balance resolution transaction? Any unfulfilled linked carry-forward item will be cancelled.')) {
      return;
    }
    try {
      dataStore.reverseResolution(resolutionId, 'Manual reversal by operations');
      loadData();
      setDataVersion(v => v + 1);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('app:data-updated'));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to reverse resolution');
    }
  };

  const handleAddItemToPO = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemQty || parseFloat(itemQty) <= 0) return;

    dataStore.addPurchaseOrderItem(po.id, {
      grade_code: itemGrade.trim() || '1.2311',
      grade_doc: itemGradeDoc.trim() || undefined,
      section_name: itemSection,
      diameter_width: parseFloat(itemDiaW) || 0,
      thickness: parseFloat(itemThk) || 0,
      length: parseFloat(itemLen) || 0,
      treatment: itemTreatment.trim() || 'Annealed',
      condition_name: itemCondition.trim() || 'BLACK ROLLED',
      lot_number: itemLotNo.trim() || undefined,
      ordered_quantity: parseFloat(itemQty),
      purchase_price: parseFloat(itemPrice) || 0,
      currency: po.currency,
      expected_delivery_date: itemExpDelivery || po.expected_delivery_date || undefined
    });

    setIsAddItemOpen(false);
    setItemLotNo('');
    setItemQty('');
    setItemPrice('');
    setItemDiaW('');
    setItemThk('');
    setItemLen('');
    setItemGradeDoc('');
    loadData();
    setDataVersion(v => v + 1);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('app:data-updated'));
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/purchasing/purchase-orders" className="hover:text-blue-600 flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Purchase Orders</span>
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-900">PO {po.po_number}</span>
        </div>

        <div className="flex items-center gap-2.5">
          {!isViewer && (
            <button
              onClick={handleOpenEditPO}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg card-shadow transition-colors cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5 text-slate-600" />
              <span>Edit PO Details</span>
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete PO</span>
            </button>
          )}

          {!isViewer && (
            <>
              <button
                onClick={() => setIsAddItemOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg card-shadow transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-blue-600" />
                <span>Add Item to PO</span>
              </button>

              <button
                onClick={() => {
                  setTargetItemId(undefined);
                  setIsAddReceiptOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/20 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Record Material Ready</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* PO Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 card-shadow p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-blue-600">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-slate-900">Purchase Order {po.po_number}</h1>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusBadgeClass(po.status)}`}>
                  {po.status}
                </span>
                {po.is_overdue && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 border border-rose-200 text-rose-700">
                    {po.days_overdue} days overdue
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Supplier: <strong className="text-slate-800">{po.supplier_name}</strong></span>
                {po.origin_make_name && (
                  <span className="text-slate-400">| Make: {po.origin_make_name}</span>
                )}
              </p>
            </div>
          </div>

          {/* Quick Quantities Summary Widget */}
          <div className="grid grid-cols-3 gap-4 bg-slate-50 px-4 py-3 rounded-lg border border-slate-200 text-center">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ordered</span>
              <span className="text-sm font-bold text-slate-800">{formatWeight(po.total_ordered_qty)}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Recd / Ready Qty</span>
              <span className="text-sm font-bold text-emerald-600">{formatWeight(po.total_received_qty || po.total_ready_qty || 0)}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pending</span>
              {(() => {
                const isSettled = Math.abs((po.total_ordered_qty || 0) - (po.total_received_qty || 0)) < 0.001;
                const bal = isSettled ? 0 : (po.total_balance_qty ?? ((po.total_ordered_qty || 0) - (po.total_received_qty || 0)));
                return (
                  <span className={`text-sm font-bold ${!isSettled && bal < 0 ? 'text-purple-700' : isSettled ? 'text-slate-400' : 'text-blue-700'}`}>
                    {formatWeight(bal)}
                  </span>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Contract Meta Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4 pt-5 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Order Date</span>
            <span className="font-semibold text-slate-800">{formatDate(po.order_date)}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Customer</span>
            <span className="font-semibold text-blue-800">{po.customer_name || 'Sandeep Edgetech (Self)'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Reference Person</span>
            <span className="font-semibold text-slate-800">{po.reference_person || po.reference || '—'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Origin / Make</span>
            <span className="font-semibold text-slate-800">{po.origin || po.origin_make_name || '—'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Commission</span>
            <span className="font-semibold text-emerald-700">{po.commission ? (typeof po.commission === 'number' ? `$${po.commission}` : po.commission) : '—'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Currency</span>
            <span className="font-semibold text-slate-800">{po.currency}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Payment Terms</span>
            <span className="font-semibold text-slate-800">{po.payment_terms || '—'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Delivery Terms / Port</span>
            <span className="font-semibold text-slate-800">{po.delivery_terms || 'FOB'} / {po.destination || 'N.S.'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Order Confirmation (O/C)</span>
            <span className="font-semibold text-slate-800">
              {po.oc_number ? `${po.oc_number}${po.oc_date ? ` (${formatDate(po.oc_date)})` : ''}` : '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Expected Delivery</span>
            <span className="font-semibold text-slate-800">{formatDate(po.expected_delivery_date)}</span>
          </div>
        </div>
        {po.remarks && (
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-400">Remarks:</span>
            <span>{po.remarks}</span>
          </div>
        )}

        {/* Linked Inbound Logistics from INCOMING STOCK */}
        {(() => {
          const incItems = dataStore.getIncomingStockForPO(po.po_number);
          if (incItems.length === 0) return null;
          const transitItems = incItems.filter(i => i.received_status === 'IN_TRANSIT');
          const receivedItems = incItems.filter(i => i.received_status === 'RECEIVED');
          const lotsList = Array.from(new Set(incItems.map(i => i.lot_number))).filter(Boolean);

          return (
            <div className="mt-4 p-4 bg-gradient-to-r from-blue-50/80 to-indigo-50/60 rounded-xl border border-blue-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-blue-200/60">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-blue-600 text-white rounded-lg shadow-sm">
                    <Ship className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-blue-950 uppercase tracking-wider">
                      Inbound Logistics & Maritime Transit (INCOMING STOCK.xlsx)
                    </h4>
                    <p className="text-[11px] text-blue-700">
                      {incItems.length} linked shipment items across Lot(s): <strong className="font-mono">{lotsList.join(', ')}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-start sm:self-auto">
                  <Link
                    href={`/purchasing/shipments?tab=ports&search=${encodeURIComponent(po.po_number)}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-white px-2.5 py-1 rounded-md border border-indigo-200 shadow-2xs"
                    title="Track Port ETA & Maritime Hub for this PO"
                  >
                    <Anchor className="h-3 w-3 text-indigo-600" />
                    <span>Port ETA Hub</span>
                  </Link>

                  <Link
                    href={`/purchasing/shipments?tab=shipments&search=${encodeURIComponent(po.po_number)}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900 bg-white px-2.5 py-1 rounded-md border border-blue-200 shadow-2xs"
                  >
                    <span>Open Shipments Tracker</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">In-Transit Cargo</span>
                  <span className="font-extrabold text-blue-700 text-sm">
                    {formatWeight(transitItems.reduce((acc, i) => acc + (Number(i.weight) || 0), 0))}
                  </span>
                  <span className="text-[10px] text-slate-500 block">({transitItems.length} line items at sea)</span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Discharge Port & Terms</span>
                  <span className="font-bold text-slate-800">
                    {incItems[0]?.port || po.destination || 'N.S.'} ({incItems[0]?.delivery_terms || po.delivery_terms || 'FOB'})
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Sea Port ETA</span>
                  <span className="font-bold text-slate-800">
                    {incItems[0]?.eta_seaport ? formatDate(incItems[0].eta_seaport) : 'In Transit'}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Heat / Metallurgy</span>
                  <span className="font-bold font-mono text-slate-800">
                    {incItems.find(i => i.heat_no)?.heat_no ? `Heat: ${incItems.find(i => i.heat_no)?.heat_no}` : 'Verified specs'}
                  </span>
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Material Line Items Table */}
      <div className="bg-white rounded-xl border border-slate-200 card-shadow overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-blue-600" />
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Ordered Material Items ({po.items?.length || 0})
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {selectedItemIds.length > 0 && (
              <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1 rounded-lg">
                <span className="text-xs font-bold text-blue-900">
                  {selectedItemIds.length} item{selectedItemIds.length > 1 ? 's' : ''} selected
                </span>
                <button
                  type="button"
                  onClick={() => handleOpenBulkAction()}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded shadow-sm transition-colors"
                  title="Execute stage progression (Ready, Shipped, Received) across selected items"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Bulk Action</span>
                  <span className="text-[10px] opacity-80">▾</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenBulkReceipt('UPDATE')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded shadow-sm transition-colors"
                  title="Bulk edit Lot No. and Invoice info for existing receipts"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Bulk Edit</span>
                </button>
                <button
                  type="button"
                  onClick={handleBulkShortClose}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-200 rounded shadow-sm transition-colors cursor-pointer"
                  title="Short close selected open/actionable items"
                >
                  <AlertTriangle className="h-3 w-3" />
                  <span>Short Close</span>
                </button>
                {!isViewer && (
                  <button
                    type="button"
                    onClick={handleBulkDelete}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-200 rounded shadow-sm transition-colors cursor-pointer"
                    title={`Delete selected ${selectedItemIds.length} item(s) from this PO`}
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Delete Selected</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedItemIds([])}
                  className="text-xs text-slate-500 hover:text-slate-700 underline px-1"
                >
                  Clear
                </button>
              </div>
            )}
            <button
              onClick={() => setIsAddItemOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Material Item</span>
            </button>
            <span className="text-[11px] text-slate-400 hidden sm:inline">Click any row to inspect complete receipt history & lot details</span>
          </div>
        </div>

        <div className="overflow-auto max-h-[calc(100vh-320px)] min-h-[300px] relative w-full">
          <table className="w-full text-left border-separate border-spacing-0">
            <thead className="sticky top-0 z-10 bg-slate-50">
              <tr>
                <th className="table-header w-10 text-center">
                  <input 
                    type="checkbox"
                    aria-label="Select all items"
                    checked={selectedItemIds.length > 0 && selectedItemIds.length === (po.items?.length || 0)}
                    ref={el => {
                      if (el) el.indeterminate = selectedItemIds.length > 0 && selectedItemIds.length < (po.items?.length || 0);
                    }}
                    onChange={toggleSelectAll}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer h-4 w-4"
                  />
                </th>
                <th className="table-header">Line #</th>
                <th className="table-header">Steel Grade</th>
                <th className="table-header">Doc Grade</th>
                <th className="table-header">Section</th>
                <th className="table-header">Dimensions (W x T x L)</th>
                <th className="table-header">Treatment & Condition</th>
                <th className="table-header text-right">Price</th>
                <th className="table-header text-right">Ordered Qty</th>
                <th className="table-header text-right">Recd / Ready Qty</th>
                <th className="table-header text-right">Pending Qty</th>
                <th className="table-header text-center">Receipts</th>
                <th className="table-header text-center">Status</th>
                <th className="table-header text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {po.items?.map((item) => {
                const dimStr = `${item.diameter_width || '—'} ${item.thickness ? 'x ' + item.thickness : ''} ${item.length ? 'x ' + item.length : ''} mm`;
                const isFullySettled = Math.abs(item.ordered_quantity - (item.received_quantity || 0)) < 0.001;
                const itemBal = item.balance_quantity !== undefined && item.balance_quantity !== null
                  ? item.balance_quantity
                  : (item.ordered_quantity - (item.received_quantity || 0));
                const actionable = isFullySettled
                  ? 0
                  : (item.actionable_pending_qty !== undefined && item.actionable_pending_qty !== 0
                      ? item.actionable_pending_qty
                      : itemBal);
                const physicalShort = isFullySettled ? 0 : (item.physical_short_qty ?? Math.max(0, item.ordered_quantity - (item.received_quantity || 0)));
                const isCF = Boolean(item.is_carried_forward || item.created_from_item_id || item.remarks?.toLowerCase().includes('carry forward'));

                return (
                  <tr 
                    key={item.id} 
                    onClick={() => setSelectedItem(item)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors group"
                  >
                    <td className="table-cell text-center" onClick={(e) => e.stopPropagation()}>
                      <input 
                        type="checkbox"
                        aria-label={`Select item ${item.line_number}`}
                        checked={selectedItemIds.includes(item.id)}
                        onChange={() => toggleSelectItem(item.id)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer h-4 w-4"
                      />
                    </td>
                    <td className="table-cell font-mono font-bold text-slate-500">#{item.line_number}</td>
                    <td className="table-cell font-bold text-slate-900">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span>{item.grade_code}</span>
                        {isCF && (
                          <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200 text-[10px] font-bold tracking-tight inline-flex items-center gap-0.5 shadow-sm" title="Carry Forward item">
                            [Carry Forward]
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="table-cell text-slate-500">{item.grade_doc || '—'}</td>
                    <td className="table-cell font-medium text-slate-700">{item.section_name}</td>
                    <td className="table-cell font-mono text-slate-800">{dimStr}</td>
                    <td className="table-cell text-slate-600">
                      <span className="font-medium text-slate-800">
                        {item.treatment || (item.unit && item.unit !== 'KG' ? '—' : 'Annealed')}
                      </span>
                      {(item.condition_name || !item.unit || item.unit === 'KG') && (
                        <span className="text-[10px] text-slate-500 font-medium block">{item.condition_name || 'BLACK ROLLED'}</span>
                      )}
                      <div className="flex flex-wrap items-center gap-1 mt-0.5">
                        {item.lot_number && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-mono font-bold">
                            Lot: {item.lot_number}
                          </span>
                        )}
                        {item.container_no && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-mono font-semibold">
                            Cont: {item.container_no}
                          </span>
                        )}
                        {item.port_of_loading && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold">
                            POL: {item.port_of_loading}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="table-cell text-right font-mono text-slate-700">
                      {formatCurrency(item.purchase_price, item.currency)}
                    </td>
                    <td className="table-cell text-right font-semibold text-slate-800">
                      {item.unit && item.unit !== 'KG' && (Number(item.ordered_quantity) || 0) === 0 && item.pieces
                        ? String(item.pieces)
                        : formatWeight(item.ordered_quantity)}
                    </td>
                    <td className="table-cell text-right font-bold text-emerald-600">
                      {formatWeight((item.received_quantity ?? 0) > 0 ? item.received_quantity : (item.ready_quantity || 0))}
                    </td>
                    <td className={`table-cell text-right font-bold ${!isFullySettled && actionable < 0 ? 'text-purple-700' : isFullySettled ? 'text-slate-400' : 'text-blue-700'}`}>
                      <div>{formatWeight(isFullySettled ? 0 : actionable)}</div>
                      {!isFullySettled && actionable > 0 && (
                        <div className="text-[10px] text-amber-700 font-normal">
                          Short: {formatWeight(physicalShort > actionable ? physicalShort : actionable)}
                        </div>
                      )}
                      {!isFullySettled && actionable < 0 && (
                        <div className="text-[10px] text-purple-600 font-normal">
                          Over: {formatWeight(Math.abs(actionable))}
                        </div>
                      )}
                    </td>
                    <td className="table-cell text-center font-bold text-slate-600">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border">
                        {item.receipt_count || 0}
                      </span>
                    </td>
                    <td className="table-cell text-center">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border tracking-wide uppercase ${getStatusBadgeClass(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="table-cell text-right whitespace-nowrap">
                      {isViewer ? (
                        <div className="flex items-center justify-end gap-1.5">
                          {item.status === 'In Transit' && (
                            <Link
                              href={`/purchasing/shipments?tab=ports&search=${encodeURIComponent(item.lot_number || po.po_number)}`}
                              className="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold text-[11px] transition-colors flex items-center gap-1"
                              title="Track Port ETA and sea shipment details"
                            >
                              <Anchor className="h-3 w-3" />
                              <span>Port ETA</span>
                            </Link>
                          )}
                          <span className="text-[11px] text-slate-400 italic font-medium px-2 py-0.5">View Only</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {/* 1. Status is Open -> Ready button */}
                          {item.status === 'Open' && (
                            <button
                              onClick={() => handleOpenReceiptForItem(item.id)}
                              className="px-2.5 py-1 rounded bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 border border-blue-200 font-bold text-[11px] transition-colors flex items-center gap-1 shadow-sm"
                              title="Record material ready at mill / supplier"
                            >
                              <PackagePlus className="h-3 w-3" />
                              <span>Ready</span>
                            </button>
                          )}

                          {/* 2. Status is Ready to Ship -> Shipped button */}
                          {item.status === 'Ready to Ship' && (
                            <button
                              onClick={() => handleOpenShipmentModal(item)}
                              className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] shadow-sm transition-colors flex items-center gap-1"
                              title="Record maritime dispatch details (Date of Shipment, Port ETA, Heat, SIMS, Terms)"
                            >
                              <Ship className="h-3 w-3" />
                              <span>Shipped</span>
                            </button>
                          )}

                          {/* 3. Status is In Transit -> Received button & Port ETA link */}
                          {item.status === 'In Transit' && (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleOpenReceiveModal(item)}
                                className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-sm transition-colors flex items-center gap-1"
                                title="Confirm physical arrival into warehouse"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                <span>Received</span>
                              </button>
                              <Link
                                href={`/purchasing/shipments?tab=ports&search=${encodeURIComponent(item.lot_number || po.po_number)}`}
                                className="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold text-[11px] transition-colors flex items-center gap-1"
                                title="Track Port ETA and sea shipment details"
                              >
                                <Anchor className="h-3 w-3" />
                                <span>Port ETA</span>
                              </Link>
                            </div>
                          )}

                          {/* 4. Status is Received -> Received badge */}
                          {item.status === 'Received' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 text-[10px]">
                              <CheckCircle className="h-3 w-3 text-emerald-600" />
                              <span>Received</span>
                            </span>
                          )}

                          {/* Fallback for other statuses */}
                          {!['Open', 'Ready to Ship', 'In Transit', 'Received'].includes(item.status) && (
                            <button
                              onClick={() => handleOpenReceiptForItem(item.id)}
                              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 font-semibold text-[11px] transition-colors"
                            >
                              Ready
                            </button>
                          )}

                          {/* Balance resolution / Short Close button */}
                          {actionable > 0 && item.status !== 'In Transit' && (
                            item.status === 'Open' ? (
                              <button
                                type="button"
                                onClick={() => handleOpenResolveBalance(item, true)}
                                className="px-2.5 py-1 rounded bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 font-semibold text-[11px] transition-colors flex items-center gap-1 shadow-sm cursor-pointer"
                                title="Short close this open item (mill unable to supply / full shortage)"
                              >
                                <AlertTriangle className="h-3 w-3" />
                                <span>Short Close</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleOpenResolveBalance(item, false)}
                                className="px-2 py-1 rounded bg-slate-50 hover:bg-amber-600 hover:text-white text-amber-800 border border-amber-200 font-semibold text-[11px] transition-colors cursor-pointer"
                                title="Resolve remaining balance"
                              >
                                Resolve
                              </button>
                            )
                          )}

                          {/* Edit Item button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEditItem(item)}
                            className="px-2 py-1 rounded bg-slate-50 hover:bg-slate-700 hover:text-white text-slate-700 border border-slate-200 font-semibold text-[11px] transition-colors flex items-center gap-1 shadow-sm cursor-pointer"
                            title="Edit Item Details (Specs, Logistics, Heat #, SIMS, HSN)"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>

                          {/* Delete Item button */}
                          {!isViewer && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteItem(item);
                              }}
                              className="px-2 py-1 rounded bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 font-semibold text-[11px] transition-colors flex items-center gap-1 shadow-sm cursor-pointer"
                              title={`Delete Item #${item.line_number}`}
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Item Detail Drilldown Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-3xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-600">
                  <Package className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-base font-bold">
                    Material Item #{selectedItem.line_number} — {selectedItem.grade_code}
                  </h2>
                  <p className="text-xs text-slate-400">PO {po.po_number} Line Item Specification & Fulfillment Timeline</p>
                </div>
              </div>
              <button onClick={() => setSelectedItem(null)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-xs text-slate-700">
              {/* Carry Forward Outbound Banner */}
              {selectedItem.carried_forward_to_item_id && (() => {
                const linked = po.items?.find(i => i.id === selectedItem.carried_forward_to_item_id);
                return (
                  <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2 text-indigo-900">
                      <Split className="h-4 w-4 text-indigo-600 flex-shrink-0" />
                      <div>
                        <strong className="font-bold">Balance Carried Forward:</strong>{' '}
                        <span>{formatWeight(selectedItem.carried_forward_qty)} carried forward to PO Item #{linked?.line_number || selectedItem.carried_forward_to_item_id}</span>
                      </div>
                    </div>
                    {linked && (
                      <button
                        onClick={() => setSelectedItem(linked)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-white px-2.5 py-1 rounded-lg border border-indigo-200 hover:bg-indigo-100 transition-colors shadow-sm"
                      >
                        <span>View Item #{linked.line_number}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })()}

              {/* Created From Inbound Banner */}
              {selectedItem.created_from_item_id && (() => {
                const source = po.items?.find(i => i.id === selectedItem.created_from_item_id);
                return (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2 text-blue-900">
                      <Split className="h-4 w-4 text-blue-600 flex-shrink-0 rotate-180" />
                      <div>
                        <strong className="font-bold">Derived Order Item:</strong>{' '}
                        <span>Created from {formatWeight(selectedItem.ordered_quantity)} outstanding balance of PO Item #{source?.line_number || selectedItem.created_from_item_id}</span>
                      </div>
                    </div>
                    {source && (
                      <button
                        onClick={() => setSelectedItem(source)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-white px-2.5 py-1 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors shadow-sm"
                      >
                        <span>View Original #{source.line_number}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })()}

              {/* Carry Forward Inbound Banner */}
              {Boolean(selectedItem.is_carried_forward || selectedItem.remarks?.toLowerCase().includes('carry forward')) && !selectedItem.created_from_item_id && (
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2 text-purple-900">
                    <Split className="h-4 w-4 text-purple-600 flex-shrink-0" />
                    <div>
                      <strong className="font-bold">Carry Forward Item:</strong>{' '}
                      <span>Carried forward quantity ({formatWeight(selectedItem.ordered_quantity)}) from previous balance/order.</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Specification Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Grade</span>
                  <span className="font-bold text-slate-900">{selectedItem.grade_code}</span>
                  {selectedItem.grade_doc && (
                    <span className="text-[10px] text-slate-500 block">Doc: {selectedItem.grade_doc}</span>
                  )}
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Profile & Dimensions</span>
                  <span className="font-bold text-slate-900">
                    {selectedItem.section_name} ({selectedItem.diameter_width || '—'}{selectedItem.thickness ? 'x' + selectedItem.thickness : ''}{selectedItem.length ? 'x' + selectedItem.length : ''} mm)
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Condition & Treatment</span>
                  <span className="font-semibold text-slate-800">
                    {selectedItem.treatment || 'Annealed'}, {selectedItem.condition_name || 'BLACK ROLLED'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Contract Price</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatCurrency(selectedItem.purchase_price, selectedItem.currency)}
                  </span>
                </div>
              </div>

              {/* Shipping & Logistics Details Card */}
              {(selectedItem.container_no || selectedItem.port_of_loading || selectedItem.destination_port || selectedItem.delivery_terms || selectedItem.heat_no || selectedItem.sims) && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-amber-50/40 rounded-xl border border-amber-200/80 text-xs">
                  <div>
                    <span className="text-[10px] text-amber-700 uppercase font-bold tracking-wider block">Container Number</span>
                    <span className="font-mono font-bold text-slate-900">{selectedItem.container_no || '—'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-amber-700 uppercase font-bold tracking-wider block">Port of Load (POL)</span>
                    <span className="font-semibold text-slate-800">{selectedItem.port_of_loading || '—'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-amber-700 uppercase font-bold tracking-wider block">Port of Discharge (POD)</span>
                    <span className="font-semibold text-slate-800">{selectedItem.destination_port || po.destination || 'N.S.'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-amber-700 uppercase font-bold tracking-wider block">Heat # / SIMS</span>
                    <span className="font-mono text-slate-800">{[selectedItem.heat_no, selectedItem.sims].filter(Boolean).join(' • ') || '—'}</span>
                  </div>
                </div>
              )}

              {/* Quantity Summary Card (Section 6) */}
              <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                  <span className="font-bold text-xs uppercase tracking-wider text-slate-700">Quantity & Balance Breakdown</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(selectedItem.status)}`}>
                    {selectedItem.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-center">
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Ordered</span>
                    <span className="text-sm font-bold text-slate-900">{formatWeight(selectedItem.ordered_quantity)}</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Received</span>
                    <span className="text-sm font-bold text-emerald-600">{formatWeight(selectedItem.received_quantity)}</span>
                  </div>
                  {(() => {
                    const isSelectedSettled = Math.abs(selectedItem.ordered_quantity - (selectedItem.received_quantity || 0)) < 0.001;
                    const selPhysicalShort = isSelectedSettled ? 0 : (selectedItem.physical_short_qty ?? Math.max(0, selectedItem.ordered_quantity - (selectedItem.received_quantity || 0)));
                    const selItemBal = selectedItem.balance_quantity !== undefined && selectedItem.balance_quantity !== null
                      ? selectedItem.balance_quantity
                      : (selectedItem.ordered_quantity - (selectedItem.received_quantity || 0));
                    const selBal = isSelectedSettled
                      ? 0
                      : (selectedItem.actionable_pending_qty !== undefined && selectedItem.actionable_pending_qty !== 0
                          ? selectedItem.actionable_pending_qty
                          : selItemBal);
                    return (
                      <>
                        <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                          <span className="text-[10px] text-slate-400 font-bold uppercase block">Physical Short</span>
                          <span className="text-sm font-bold text-slate-700">
                            {formatWeight(selPhysicalShort)}
                          </span>
                        </div>
                        <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                          <span className="text-[10px] text-slate-400 font-bold uppercase block">Carried Forward</span>
                          <span className="text-sm font-bold text-indigo-600">{formatWeight(isSelectedSettled ? 0 : (selectedItem.carried_forward_qty || 0))}</span>
                        </div>
                        <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                          <span className="text-[10px] text-slate-400 font-bold uppercase block">Waived / Short</span>
                          <span className="text-sm font-bold text-amber-600">{formatWeight(isSelectedSettled ? 0 : (selectedItem.waived_qty || 0))}</span>
                        </div>
                        <div className={`p-2.5 rounded-lg border ${!isSelectedSettled && selBal < 0 ? 'bg-purple-50 border-purple-200' : isSelectedSettled ? 'bg-slate-50 border-slate-200' : 'bg-blue-50 border-blue-200'}`}>
                          <span className={`text-[10px] font-bold uppercase block ${!isSelectedSettled && selBal < 0 ? 'text-purple-600' : isSelectedSettled ? 'text-slate-500' : 'text-blue-600'}`}>
                            {!isSelectedSettled && selBal < 0 ? 'Over Received' : isSelectedSettled ? 'Settled' : 'Pending Qty'}
                          </span>
                          <span className={`text-sm font-bold ${!isSelectedSettled && selBal < 0 ? 'text-purple-900' : isSelectedSettled ? 'text-slate-600' : 'text-blue-900'}`}>
                            {formatWeight(selBal)}
                          </span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Balance Resolution History */}
              {(() => {
                const itemRes = dataStore.getBalanceResolutions(selectedItem.id);
                if (!itemRes || itemRes.length === 0) return null;
                return (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b pb-2">
                      <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                        <RotateCcw className="h-4 w-4 text-amber-600" />
                        <span>Balance Resolution History ({itemRes.length})</span>
                      </h3>
                    </div>
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200">
                          <tr>
                            <th className="p-2.5 font-bold text-slate-600">Type</th>
                            <th className="p-2.5 font-bold text-slate-600 text-right">Resolved Qty</th>
                            <th className="p-2.5 font-bold text-slate-600">Reason & Remarks</th>
                            <th className="p-2.5 font-bold text-slate-600">Date & By</th>
                            <th className="p-2.5 font-bold text-slate-600 text-center">Status</th>
                            <th className="p-2.5 font-bold text-slate-600 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {itemRes.map(res => (
                            <tr key={res.id} className="hover:bg-slate-50">
                              <td className="p-2.5">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  res.resolution_type === 'CARRY_FORWARD' 
                                    ? 'bg-indigo-100 text-indigo-800' 
                                    : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {res.resolution_type === 'CARRY_FORWARD' ? 'Carry Forward' : 'Waived'}
                                </span>
                              </td>
                              <td className="p-2.5 text-right font-bold text-slate-800 font-mono">
                                {formatWeight(res.quantity)}
                              </td>
                              <td className="p-2.5">
                                <div className="font-medium text-slate-800">{res.reason}</div>
                                {res.remarks && <div className="text-[11px] text-slate-500">{res.remarks}</div>}
                                {res.linked_po_item_id && (
                                  <div className="text-[10px] text-indigo-600 font-mono">Linked Item: {res.linked_po_item_id}</div>
                                )}
                              </td>
                              <td className="p-2.5 text-slate-500 whitespace-nowrap">
                                <div>{formatDate(res.created_at)}</div>
                                <div className="text-[10px] text-slate-400">{res.created_by}</div>
                              </td>
                              <td className="p-2.5 text-center">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  res.status === 'ACTIVE' 
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                    : 'bg-rose-50 text-rose-700 border border-rose-200 line-through'
                                }`}>
                                  {res.status}
                                </span>
                              </td>
                              <td className="p-2.5 text-right">
                                {res.status === 'ACTIVE' && canEdit && (
                                  <button
                                    onClick={() => handleReverseResolution(res.id)}
                                    className="px-2 py-1 text-[10px] font-bold text-rose-600 hover:bg-rose-50 rounded border border-rose-200 transition-colors"
                                  >
                                    Reverse
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}

              {/* Receipt Timeline */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                    <History className="h-4 w-4 text-emerald-600" />
                    <span>Physical Receipt Timeline ({selectedItem.receipts?.length || 0} Deliveries)</span>
                  </h3>
                  {!isViewer && (
                    <button
                      onClick={() => {
                        const itId = selectedItem.id;
                        setSelectedItem(null);
                        handleOpenReceiptForItem(itId);
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold text-blue-600 hover:text-white hover:bg-blue-600 rounded border border-blue-200 transition-colors"
                    >
                      + Record Receipt
                    </button>
                  )}
                </div>

                {!selectedItem.receipts || selectedItem.receipts.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 border border-dashed rounded-lg">
                    No physical receipts have been recorded against this line item yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {selectedItem.receipts.map((rc, idx) => (
                      <div key={rc.id} className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-blue-100 text-blue-800">
                              {rc.receipt_number}
                            </span>
                            <span className="font-semibold text-slate-800">{formatDate(rc.receipt_date)}</span>
                            {rc.supplier_invoice_number && (
                              <span className="text-slate-500">
                                • Inv: <strong className="text-slate-700 font-mono">{rc.supplier_invoice_number}</strong>
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Assigned to Lot: <strong className="text-slate-800 font-mono">{rc.lot_number || 'UNASSIGNED'}</strong>
                            {rc.container_no && (
                              <span className="ml-2 font-mono text-[10px] bg-amber-100/80 text-amber-800 px-1.5 py-0.5 rounded font-semibold border border-amber-200">
                                Cont: {rc.container_no}
                              </span>
                            )}
                            {rc.port_of_loading && (
                              <span className="ml-1 text-[10px] bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded font-semibold">
                                POL: {rc.port_of_loading}
                              </span>
                            )}
                            {rc.raw_formula && (
                              <span className="ml-2 font-mono text-[10px] bg-slate-200/70 px-1 py-0.5 rounded text-slate-600">
                                Formula: {rc.raw_formula}
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="text-sm font-bold text-emerald-600 block">
                              +{formatWeight(rc.received_quantity)}
                            </span>
                            <span className="text-[10px] text-slate-400">Warehouse Receipt</span>
                          </div>
                          {!isViewer && (
                            <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                              <button
                                type="button"
                                onClick={() => setEditingReceipt(rc)}
                                title="Edit Receipt"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingReceipt(rc)}
                                title="Delete Receipt"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal Footer Actions */}
              <div className="pt-4 border-t flex items-center justify-between">
                <div>
                  {(() => {
                    const isSelectedSettled = Math.abs(selectedItem.ordered_quantity - (selectedItem.received_quantity || 0)) < 0.001;
                    const actQty = isSelectedSettled ? 0 : (selectedItem.actionable_pending_qty ?? selectedItem.balance_quantity ?? 0);
                    if (actQty <= 0 || isViewer) return null;
                    const isOpen = selectedItem.status === 'Open';
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          const it = selectedItem;
                          setSelectedItem(null);
                          handleOpenResolveBalance(it, isOpen);
                        }}
                        className={`px-4 py-2 rounded-lg font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer ${
                          isOpen
                            ? 'bg-rose-600 hover:bg-rose-700 text-white'
                            : 'bg-amber-600 hover:bg-amber-700 text-white'
                        }`}
                        title={isOpen ? 'Short close this open item (mill unable to supply / full shortage)' : 'Resolve remaining balance'}
                      >
                        {isOpen ? <AlertTriangle className="h-3.5 w-3.5" /> : <Split className="h-3.5 w-3.5" />}
                        <span>{isOpen ? `Short Close Item (${formatWeight(actQty)})` : `Resolve Balance (${formatWeight(actQty)})`}</span>
                      </button>
                    );
                  })()}
                </div>
                <div className="flex items-center gap-2">
                  {!isViewer && (
                    <button
                      type="button"
                      onClick={() => {
                        const it = selectedItem;
                        setSelectedItem(null);
                        handleDeleteItem(it);
                      }}
                      className="px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 font-semibold text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Delete this item from PO"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete Item</span>
                    </button>
                  )}
                  {!isViewer && (
                    <button
                      type="button"
                      onClick={() => {
                        const it = selectedItem;
                        setSelectedItem(null);
                        handleOpenEditItem(it);
                      }}
                      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit Item</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Material Item to PO Modal */}
      {isAddItemOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 animate-in fade-in zoom-in-95 my-6">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2 text-blue-600">
                <Package className="h-5 w-5" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">Add Material Item to PO {po.po_number}</h2>
                  <p className="text-xs text-slate-500">Append a new material specification and contracted quantity to this order</p>
                </div>
              </div>
              <button onClick={() => setIsAddItemOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddItemToPO} className="space-y-4 text-xs text-slate-700">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Steel Grade *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1.2311"
                    value={itemGrade}
                    onChange={(e) => setItemGrade(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Doc Grade Alias</label>
                  <input
                    type="text"
                    placeholder="e.g. 1.2312"
                    value={itemGradeDoc}
                    onChange={(e) => setItemGradeDoc(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Section</label>
                  <select
                    value={itemSection}
                    onChange={(e) => setItemSection(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="Plate">Plate</option>
                    <option value="Round">Round</option>
                    <option value="FLAT">FLAT</option>
                    <option value="Block">Block</option>
                    <option value="Square">Square</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Treatment</label>
                  <input
                    type="text"
                    placeholder="Annealed / Q&T"
                    value={itemTreatment}
                    onChange={(e) => setItemTreatment(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Surface Condition</label>
                  <input
                    type="text"
                    placeholder="BLACK ROLLED / BRIGHT"
                    value={itemCondition}
                    onChange={(e) => setItemCondition(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Lot No. (Batch / Heat #)</label>
                  <input
                    type="text"
                    placeholder="e.g. LOT-1093-01 / HT-982"
                    value={itemLotNo}
                    onChange={(e) => setItemLotNo(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Expected Delivery Date</label>
                  <input
                    type="date"
                    value={itemExpDelivery}
                    onChange={(e) => setItemExpDelivery(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Dia / Width (mm)</label>
                  <input
                    type="number"
                    placeholder="e.g. 2300"
                    value={itemDiaW}
                    onChange={(e) => setItemDiaW(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Thickness (mm)</label>
                  <input
                    type="number"
                    placeholder="e.g. 32"
                    value={itemThk}
                    onChange={(e) => setItemThk(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Length (mm)</label>
                  <input
                    type="number"
                    placeholder="e.g. 5800"
                    value={itemLen}
                    onChange={(e) => setItemLen(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Ordered Quantity (KG) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 5000"
                    value={itemQty}
                    onChange={(e) => setItemQty(e.target.value)}
                    className="w-full p-2 bg-white border border-blue-400 rounded-lg font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Unit Price ({po.currency})</label>
                  <input
                    type="number"
                    placeholder="e.g. 785"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {itemQty && parseFloat(itemQty) > 0 && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between text-xs">
                  <span className="text-slate-600">Calculated Item Value:</span>
                  <strong className="text-sm font-bold text-blue-900">
                    {po.currency} {((parseFloat(itemQty) || 0) * (parseFloat(itemPrice) || 0)).toLocaleString()}
                  </strong>
                </div>
              )}

              <div className="pt-3 border-t flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddItemOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm"
                >
                  Add Item to PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Add Receipt Modal for PO */}
      <AddReceiptModal
        isOpen={isAddReceiptOpen}
        onClose={() => setIsAddReceiptOpen(false)}
        defaultPoId={po.po_number}
        defaultItemId={targetItemId}
        onReceiptAdded={() => {
          setDataVersion(v => v + 1);
        }}
      />

      {/* Delete PO Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 rounded-full bg-rose-100 flex-shrink-0">
                <Trash2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Delete Purchase Order</h2>
                <p className="text-xs text-slate-500">PO {po.po_number} — {po.supplier_name}</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete purchase order <strong>PO {po.po_number}</strong>? 
              This will remove all {po.items?.length || 0} line items and any associated receipt records.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  dataStore.deletePurchaseOrder(po.id);
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new Event('app:data-updated'));
                  }
                  router.push('/purchasing/purchase-orders');
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-colors"
              >
                Yes, Delete PO
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit PO Details Modal */}
      {isEditPoOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 animate-in fade-in zoom-in-95 my-6">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2 text-blue-600">
                <Pencil className="h-5 w-5" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">Edit Purchase Order {po.po_number}</h2>
                  <p className="text-xs text-slate-500">Update supplier, order confirmation, commercial terms, or dates</p>
                </div>
              </div>
              <button onClick={() => setIsEditPoOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSavePOEdits} className="space-y-4 text-xs text-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">PO Number</label>
                  <input
                    type="text"
                    disabled
                    value={po.po_number}
                    className="w-full p-2 bg-slate-100 border border-slate-300 rounded-lg font-bold text-slate-500 cursor-not-allowed"
                  />
                  <span className="text-[10px] text-slate-400">PO Number cannot be modified once created</span>
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Order Date *</label>
                  <input
                    type="date"
                    required
                    value={editOrderDate}
                    onChange={(e) => setEditOrderDate(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Supplier Name *</label>
                  <select
                    value={editSupplierName}
                    onChange={(e) => setEditSupplierName(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                  >
                    {suppliers.findIndex(s => s.supplier_name.toLowerCase() === (editSupplierName || '').toLowerCase()) === -1 && editSupplierName && (
                      <option value={editSupplierName}>{editSupplierName}</option>
                    )}
                    {suppliers.map((s, idx) => (
                      <option key={`${s.id || s.supplier_name}-${idx}`} value={s.supplier_name}>
                        {s.supplier_name} ({s.country || 'Overseas'})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Currency *</label>
                  <select
                    value={editCurrency}
                    onChange={(e) => setEditCurrency(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">Euro (€)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="YEN">Yen (¥)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Customer</label>
                  <input
                    type="text"
                    placeholder="e.g. Sandeep Edgetech (Self)"
                    value={editCustomer}
                    onChange={(e) => setEditCustomer(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Reference Person</label>
                  <input
                    type="text"
                    placeholder="e.g. Sandeep / Rep"
                    value={editReferencePerson}
                    onChange={(e) => setEditReferencePerson(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Origin / Make</label>
                  <input
                    type="text"
                    placeholder="e.g. SIJ Acroni, Germany, Posco"
                    value={editOrigin}
                    onChange={(e) => setEditOrigin(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Commission</label>
                  <input
                    type="text"
                    placeholder="e.g. $15/MT or 2%"
                    value={editCommission}
                    onChange={(e) => setEditCommission(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Delivery Terms</label>
                  <select
                    value={editDeliveryTerms}
                    onChange={(e) => setEditDeliveryTerms(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="FOB">FOB</option>
                    <option value="CFR">CFR</option>
                    <option value="CIF">CIF</option>
                    <option value="Ex-Works">Ex-Works</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Destination Port</label>
                  <input
                    type="text"
                    placeholder="e.g. N.S. / Nhava Sheva"
                    value={editDestination}
                    onChange={(e) => setEditDestination(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Payment Terms</label>
                  <select
                    value={isEditCustomPaymentTerms ? 'Custom...' : (STANDARD_PAYMENT_TERMS.includes(editPaymentTerms) ? editPaymentTerms : 'Custom...')}
                    onChange={(e) => {
                      if (e.target.value === 'Custom...') {
                        setIsEditCustomPaymentTerms(true);
                      } else {
                        setIsEditCustomPaymentTerms(false);
                        setEditPaymentTerms(e.target.value);
                      }
                    }}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                  >
                    {STANDARD_PAYMENT_TERMS.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  {isEditCustomPaymentTerms && (
                    <input
                      type="text"
                      placeholder="Enter custom payment terms"
                      value={editPaymentTerms}
                      onChange={(e) => setEditPaymentTerms(e.target.value)}
                      className="mt-1.5 w-full p-2 bg-white border border-blue-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Order Confirmation (O/C No.)</label>
                  <input
                    type="text"
                    placeholder="e.g. OC-24-901"
                    value={editOcNumber}
                    onChange={(e) => setEditOcNumber(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">O/C Date</label>
                  <input
                    type="date"
                    value={editOcDate}
                    onChange={(e) => setEditOcDate(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Expected Delivery Date</label>
                  <input
                    type="date"
                    value={editExpDelivery}
                    onChange={(e) => setEditExpDelivery(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">PO Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as PurchaseOrder['status'])}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold"
                  >
                    <option value="Open">Open</option>
                    <option value="Partially Received">Partially Received</option>
                    <option value="Received">Received</option>
                    <option value="Over Received">Over Received</option>
                    <option value="Closed">Closed</option>
                    <option value="Draft">Draft</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Remarks / Notes</label>
                  <input
                    type="text"
                    placeholder="e.g. Special testing or dispatch instructions"
                    value={editRemarks}
                    onChange={(e) => setEditRemarks(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="pt-3 border-t flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditPoOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolve Balance Modal */}
      {isResolveOpen && resolvingItem && (() => {
        const actionable = resolvingItem.actionable_pending_qty ?? resolvingItem.balance_quantity ?? 0;
        const physicalShort = resolvingItem.physical_short_qty ?? Math.max(0, resolvingItem.ordered_quantity - (resolvingItem.received_quantity || 0));
        const alreadyResolved = (resolvingItem.carried_forward_qty || 0) + (resolvingItem.waived_qty || 0);
        const cfNum = resolveOption === 'CARRY_FORWARD' ? (parseFloat(cfQty) || 0) : 0;
        const waivedNum = resolveOption === 'WAIVED' ? (parseFloat(waivedQty) || 0) : 0;
        const totalResolving = cfNum + waivedNum;
        const isOverLimit = totalResolving > actionable;
        const remainingAfter = Math.max(0, actionable - totalResolving);

        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-hidden">
            <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
              {/* Header */}
              <div className="px-6 py-4 border-b flex items-center justify-between shrink-0">
                <div className={`flex items-center gap-2.5 ${resolvingItem.status === 'Open' ? 'text-rose-600' : 'text-amber-600'}`}>
                  <div className={`p-2 rounded-lg ${resolvingItem.status === 'Open' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                    {resolvingItem.status === 'Open' ? <AlertTriangle className="h-5 w-5" /> : <Split className="h-5 w-5" />}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      {resolvingItem.status === 'Open' ? 'Short Close / Cancel Open Item Balance' : 'Resolve Remaining Balance'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      PO {po.po_number} • Line Item #{resolvingItem.line_number} ({resolvingItem.grade_code} {resolvingItem.section_name})
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsResolveOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitResolveBalance} className="flex flex-col flex-1 min-h-0 overflow-hidden">
                <div className="p-6 space-y-4 text-xs text-slate-700 overflow-y-auto flex-1">
                  {/* Balance Context Metrics Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Ordered</span>
                      <span className="font-bold text-slate-800">{formatWeight(resolvingItem.ordered_quantity)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Received</span>
                      <span className="font-bold text-emerald-600">{formatWeight(resolvingItem.received_quantity)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Physical Short</span>
                      <span className="font-bold text-slate-700">{formatWeight(physicalShort)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Already Resolved</span>
                      <span className="font-bold text-indigo-600">{formatWeight(alreadyResolved)}</span>
                    </div>
                    <div className="bg-blue-100/70 rounded-lg py-1 border border-blue-200">
                      <span className="text-[10px] text-blue-700 font-bold uppercase block">Pending Qty</span>
                      <span className="font-bold text-blue-900 text-sm">{formatWeight(actionable)}</span>
                    </div>
                  </div>
                {/* Decision Prompt */}
                <div>
                  <label className="block font-bold text-slate-900 mb-2 text-xs">
                    How do you want to handle the remaining balance of {formatWeight(actionable)}?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* Option 1: Carry Forward */}
                    <label 
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                        resolveOption === 'CARRY_FORWARD'
                          ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-500'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="resolveOption"
                        checked={resolveOption === 'CARRY_FORWARD'}
                        onChange={() => {
                          setResolveOption('CARRY_FORWARD');
                          setCfQty(String(actionable));
                          setWaivedQty('');
                        }}
                        className="mt-0.5 text-indigo-600"
                      />
                      <div>
                        <strong className="block font-bold text-slate-900">1. Carry Forward / New Item</strong>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Close this balance and spawn a new linked line item under this PO with original specs.
                        </p>
                      </div>
                    </label>

                    {/* Option 2: Short Close / Waive */}
                    <label 
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                        resolveOption === 'WAIVED'
                          ? 'border-amber-600 bg-amber-50/60 ring-1 ring-amber-500'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="resolveOption"
                        checked={resolveOption === 'WAIVED'}
                        onChange={() => {
                          setResolveOption('WAIVED');
                          setWaivedQty(String(actionable));
                          setCfQty('');
                        }}
                        className="mt-0.5 text-amber-600"
                      />
                      <div>
                        <strong className="block font-bold text-slate-900">2. Short Close / Waive</strong>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Accept shortage without expecting delivery. Preserves ordered vs received for supplier rating.
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Form Fields for Carry Forward / Waive */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3.5">
                  {/* Quantity Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {resolveOption === 'CARRY_FORWARD' && (
                      <div>
                        <label className="block font-semibold mb-1 text-slate-800">
                          Quantity to Carry Forward (KG) *
                        </label>
                        <input
                          type="number"
                          required
                          step="any"
                          min="0"
                          max={actionable}
                          value={cfQty}
                          onChange={(e) => setCfQty(e.target.value)}
                          placeholder="e.g. 1000"
                          className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-900"
                        />
                      </div>
                    )}

                    {resolveOption === 'WAIVED' && (
                      <div>
                        <label className="block font-semibold mb-1 text-slate-800">
                          Waived / Short Closed Quantity (KG) *
                        </label>
                        <input
                          type="number"
                          required
                          step="any"
                          min="0"
                          max={actionable}
                          value={waivedQty}
                          onChange={(e) => setWaivedQty(e.target.value)}
                          placeholder="e.g. 70"
                          className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 font-bold text-slate-900"
                        />
                      </div>
                    )}

                    {resolveOption === 'CARRY_FORWARD' && (
                      <div>
                        <label className="block font-semibold mb-1 text-slate-800">
                          Expected Delivery Date (New Item)
                        </label>
                        <input
                          type="date"
                          value={resolveExpDate}
                          onChange={(e) => setResolveExpDate(e.target.value)}
                          className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block font-semibold mb-1 text-slate-800">
                        Primary Reason *
                      </label>
                      <select
                        value={resolveReason}
                        onChange={(e) => setResolveReason(e.target.value)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      >
                        <option value="Full shortage / Mill unable to supply">Full shortage / Mill unable to supply</option>
                        <option value="Supplier production shortage accepted">Supplier production shortage accepted</option>
                        <option value="Commercial weight tolerance accepted (<1%)">Commercial weight tolerance accepted (&lt;1%)</option>
                        <option value="Balance carried forward to fresh schedule">Balance carried forward to fresh schedule</option>
                        <option value="Supplier out of stock / end of campaign">Supplier out of stock / end of campaign</option>
                        <option value="Cancelled by mutual commercial agreement">Cancelled by mutual commercial agreement</option>
                        <option value="Material specification superseded">Material specification superseded</option>
                        <option value="Other / Special Reason">Other / Special Reason</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Remarks / Documentation Notes</label>
                    <input
                      type="text"
                      placeholder="e.g. Agreed via email with supplier rep on 28-Sep"
                      value={resolveRemarks}
                      onChange={(e) => setResolveRemarks(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  {/* Live Calculation Summary */}
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                    <div className="space-x-2">
                      <span className="text-slate-500">Total Resolving:</span>
                      <strong className={`font-mono font-bold ${isOverLimit ? 'text-rose-600' : 'text-slate-900'}`}>
                        {formatWeight(totalResolving)}
                      </strong>
                      <span className="text-slate-400">of {formatWeight(actionable)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Remaining Actionable:</span>{' '}
                      <strong className="font-mono font-bold text-blue-700">
                        {formatWeight(remainingAfter)}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Validation Error Alert */}
                {(isOverLimit || resolveError) && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-rose-600 flex-shrink-0" />
                    <span>
                      {resolveError || `Resolved quantity cannot exceed the current pending quantity of ${formatWeight(actionable)}.`}
                    </span>
                  </div>
                )}

                </div>

                {/* Submit Actions */}
                <div className="px-6 py-3.5 bg-slate-50 border-t flex items-center justify-end gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsResolveOpen(false)}
                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingResolve || isOverLimit || totalResolving <= 0}
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    {isSubmittingResolve 
                      ? 'Processing...' 
                      : (resolveOption === 'WAIVED' && resolvingItem.status === 'Open' ? 'Confirm Short Close' : 'Confirm & Apply Resolution')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* BULK ACTION HUB MODAL */}
      {isBulkReceiptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-hidden">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Bulk Action Hub ({selectedItemIds.length} items selected)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Apply lifecycle transitions or update details across selected items
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsBulkReceiptOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Action Mode Tabs */}
            <div className="px-6 pt-3 border-b border-slate-200/80 flex items-center gap-2 bg-slate-50/60 overflow-x-auto shrink-0">
              <button
                type="button"
                onClick={() => { setBulkMode('READY'); setBulkError(null); }}
                className={`px-3.5 py-2 text-xs font-bold rounded-t-lg border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  bulkMode === 'READY'
                    ? 'border-blue-600 text-blue-600 bg-white shadow-sm'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100/60'
                }`}
              >
                <PackagePlus className="h-3.5 w-3.5" />
                <span>1. Mark Ready</span>
              </button>
              <button
                type="button"
                onClick={() => { setBulkMode('SHIP'); setBulkError(null); }}
                className={`px-3.5 py-2 text-xs font-bold rounded-t-lg border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  bulkMode === 'SHIP'
                    ? 'border-indigo-600 text-indigo-600 bg-white shadow-sm'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100/60'
                }`}
              >
                <Ship className="h-3.5 w-3.5" />
                <span>2. Mark Shipped</span>
              </button>
              <button
                type="button"
                onClick={() => { setBulkMode('RECEIVE'); setBulkError(null); }}
                className={`px-3.5 py-2 text-xs font-bold rounded-t-lg border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  bulkMode === 'RECEIVE'
                    ? 'border-emerald-600 text-emerald-600 bg-white shadow-sm'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100/60'
                }`}
              >
                <PackageCheck className="h-3.5 w-3.5" />
                <span>3. Mark Received</span>
              </button>
              <button
                type="button"
                onClick={() => { setBulkMode('UPDATE'); setBulkError(null); }}
                className={`px-3.5 py-2 text-xs font-bold rounded-t-lg border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  bulkMode === 'UPDATE'
                    ? 'border-slate-800 text-slate-800 bg-white shadow-sm'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100/60'
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit Info</span>
              </button>
            </div>

            <form onSubmit={handleSubmitBulkReceipt} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Contextual Notice */}
              {bulkMode === 'READY' && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-800 text-xs flex items-start gap-2.5">
                  <PackagePlus className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">1. Record Material Ready at Mill:</span>
                    <span>
                      Assign shared Lot Number and Commercial Invoice. Selected items will transition to <strong>Ready to Ship</strong> with their ready quantities recorded.
                    </span>
                  </div>
                </div>
              )}

              {bulkMode === 'SHIP' && (
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-indigo-800 text-xs flex items-start gap-2.5">
                  <Ship className="h-4 w-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">2. Record Maritime Shipment Dispatch:</span>
                    <span>
                      Dispatch selected items for sea transit. Transitions items to <strong>In Transit</strong> and syncs them automatically to the Sea Port Tracking board.
                    </span>
                  </div>
                </div>
              )}

              {bulkMode === 'RECEIVE' && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-start gap-2.5">
                  <PackageCheck className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">3. Confirm Physical Warehouse Gate-In & Receipt:</span>
                    <span>
                      Record physical warehouse gate-in and inspection. Transitions items to <strong>Received</strong> and replenishes active warehouse inventory.
                    </span>
                  </div>
                </div>
              )}

              {bulkMode === 'UPDATE' && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs flex items-start gap-2.5">
                  <Pencil className="h-4 w-4 text-slate-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Edit Lot & Invoice Metadata:</span>
                    <span>
                      Update shared Lot Number and Commercial Invoice details across selected items without modifying their lifecycle status.
                    </span>
                  </div>
                </div>
              )}

              {/* MODE: READY OR UPDATE FIELDS */}
              {(bulkMode === 'READY' || bulkMode === 'UPDATE') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/70 p-4 rounded-xl border border-slate-200">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-slate-700">
                        Lot Number {bulkMode === 'READY' ? '*' : '(Optional)'}
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const newLot = `LOT-${po.po_number}-${Math.floor(100 + Math.random() * 900)}`;
                          setBulkLotNumber(newLot);
                          updateSavedBulkValues({ lotNumber: newLot });
                        }}
                        className="text-[10px] text-blue-600 hover:underline font-semibold"
                      >
                        Generate Lot #
                      </button>
                    </div>
                    <input
                      type="text"
                      required={bulkMode === 'READY'}
                      value={bulkLotNumber}
                      onChange={(e) => {
                        setBulkLotNumber(e.target.value);
                        updateSavedBulkValues({ lotNumber: e.target.value });
                      }}
                      placeholder="e.g. LOT-24-001"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>



                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Container Number (Optional)</label>
                    <input
                      type="text"
                      value={bulkContainerNo}
                      onChange={(e) => {
                        setBulkContainerNo(e.target.value);
                        updateSavedBulkValues({ containerNo: e.target.value });
                      }}
                      placeholder="e.g. MSKU1234567"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Port of Load (POL) (Optional)</label>
                    <input
                      type="text"
                      value={bulkPortOfLoading}
                      onChange={(e) => {
                        setBulkPortOfLoading(e.target.value);
                        updateSavedBulkValues({ portOfLoading: e.target.value });
                      }}
                      placeholder="e.g. Shanghai / Ningbo"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">Remarks / Mill Ready Notes (Optional)</label>
                    <input
                      type="text"
                      value={bulkRemarks}
                      onChange={(e) => {
                        setBulkRemarks(e.target.value);
                        updateSavedBulkValues({ remarks: e.target.value });
                      }}
                      placeholder="e.g. Materials inspected & packed at mill, ready for dispatch"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

              {/* MODE: SHIPMENT DISPATCH FIELDS */}
              {bulkMode === 'SHIP' && (
                <div className="space-y-4">
                  {/* Linked Lot & Invoice Info Badge */}
                  <div className="p-3 bg-indigo-100/70 border border-indigo-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-indigo-900 font-bold">Assigned Lot:</span>
                      <span className="font-mono font-bold bg-white px-2 py-0.5 rounded text-indigo-700 border border-indigo-200">
                        {bulkLotNumber || 'Pending'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-indigo-900 font-bold">Commercial Invoice:</span>
                      <span className="font-bold bg-white px-2 py-0.5 rounded text-indigo-700 border border-indigo-200">
                        {bulkInvoiceNumber || 'Pending'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-indigo-50/30 p-4 rounded-xl border border-indigo-100">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Date of Shipment (B/L Date) *</label>
                      <input
                        type="date"
                        required
                        value={bulkDateOfShipment}
                        onChange={(e) => {
                          setBulkDateOfShipment(e.target.value);
                          updateSavedBulkValues({ dateOfShipment: e.target.value });
                        }}
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">ETA (Sea Port Arrival) *</label>
                      <input
                        type="date"
                        required
                        value={bulkEtaSeaport}
                        onChange={(e) => {
                          setBulkEtaSeaport(e.target.value);
                          updateSavedBulkValues({ etaSeaport: e.target.value });
                        }}
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Discharge Port</label>
                      <select
                        value={bulkDischargePort}
                        onChange={(e) => {
                          setBulkDischargePort(e.target.value);
                          updateSavedBulkValues({ dischargePort: e.target.value });
                        }}
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                      >
                        <option value="N.S.">N.S. (Nhava Sheva / JNPT)</option>
                        <option value="Nhava Sheva">Nhava Sheva</option>
                        <option value="Mundra">Mundra</option>
                        <option value="Chennai">Chennai</option>
                        <option value="Hazira">Hazira</option>
                        <option value="Kolkata">Kolkata</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Delivery Terms</label>
                      <select
                        value={bulkDeliveryTerms}
                        onChange={(e) => {
                          setBulkDeliveryTerms(e.target.value);
                          updateSavedBulkValues({ deliveryTerms: e.target.value });
                        }}
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                      >
                        <option value="FOB">FOB</option>
                        <option value="CFR">CFR</option>
                        <option value="CIF">CIF</option>
                        <option value="EXW">EXW</option>
                        <option value="FCA">FCA</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Payment Terms</label>
                      <select
                        value={bulkPaymentTerms}
                        onChange={(e) => {
                          setBulkPaymentTerms(e.target.value);
                          updateSavedBulkValues({ paymentTerms: e.target.value });
                        }}
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                      >
                        <option value="DP at sight">DP at sight</option>
                        <option value="CAD (Cash Against Documents)">CAD</option>
                        <option value="LC at sight">LC at sight</option>
                        <option value="LC 30 Days from BL Date">LC 30 Days</option>
                        <option value="LC 60 Days from BL Date">LC 60 Days</option>
                        <option value="LC 90 Days from BL Date">LC 90 Days</option>
                        <option value="LC 120 Days from BL Date">LC 120 Days</option>
                        <option value="100% Advance TT">100% Advance TT</option>
                        <option value="Open Account 30 days">Open Account 30 days</option>
                        <option value="Net 30 days">Net 30 days</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-semibold text-slate-700">Quick Fill Heat # (Optional)</label>
                        {bulkHeatNo && (
                          <button
                            type="button"
                            onClick={() => {
                              const newHeats = { ...bulkItemHeatNos };
                              selectedItemIds.forEach(id => { newHeats[id] = bulkHeatNo; });
                              setBulkItemHeatNos(newHeats);
                            }}
                            className="text-[10px] text-indigo-600 hover:underline font-bold cursor-pointer"
                          >
                            Apply to All ({selectedItemIds.length})
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={bulkHeatNo}
                        onChange={(e) => {
                          setBulkHeatNo(e.target.value);
                          updateSavedBulkValues({ heatNo: e.target.value });
                        }}
                        placeholder="e.g. H-8831 (or edit per item below)"
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Container Number (Optional)</label>
                      <input
                        type="text"
                        value={bulkContainerNo}
                        onChange={(e) => {
                          setBulkContainerNo(e.target.value);
                          updateSavedBulkValues({ containerNo: e.target.value });
                        }}
                        placeholder="e.g. MSKU1234567"
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Container Type (Cntr)</label>
                      <select
                        value={bulkContainerType}
                        onChange={(e) => {
                          setBulkContainerType(e.target.value);
                          updateSavedBulkValues({ containerType: e.target.value });
                        }}
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      >
                        <option value="20ft">20ft Heavy / GP</option>
                        <option value="40ft">40ft GP</option>
                        <option value="40HC">40ft High Cube (40HC)</option>
                        <option value="LCL">LCL (Less than Container)</option>
                        <option value="Breakbulk">Breakbulk / Loose</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">No. of Containers</label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={bulkContainerCount}
                        onChange={(e) => {
                          setBulkContainerCount(e.target.value);
                          updateSavedBulkValues({ containerCount: e.target.value });
                        }}
                        placeholder="1"
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Port of Load (POL) <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        value={bulkPortOfLoading}
                        onChange={(e) => {
                          setBulkPortOfLoading(e.target.value);
                          updateSavedBulkValues({ portOfLoading: e.target.value });
                        }}
                        placeholder="e.g. Shanghai / Ningbo"
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-semibold text-slate-700">Quick Fill HSN Code (Optional)</label>
                        {bulkHsnCode && (
                          <button
                            type="button"
                            onClick={() => {
                              const newHsns = { ...bulkItemHsnCodes };
                              selectedItemIds.forEach(id => { newHsns[id] = bulkHsnCode; });
                              setBulkItemHsnCodes(newHsns);
                            }}
                            className="text-[10px] text-indigo-600 hover:underline font-bold cursor-pointer"
                          >
                            Apply to All ({selectedItemIds.length})
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={bulkHsnCode}
                        onChange={(e) => {
                          setBulkHsnCode(e.target.value);
                          updateSavedBulkValues({ hsnCode: e.target.value });
                        }}
                        placeholder="e.g. 722830 (or edit per item below)"
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Freight Forwarder Name (Optional)</label>
                      <input
                        type="text"
                        value={bulkForwarderName}
                        onChange={(e) => {
                          setBulkForwarderName(e.target.value);
                          updateSavedBulkValues({ forwarderName: e.target.value });
                        }}
                        placeholder="e.g. Kuehne+Nagel, DHL, Expeditors"
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Supplier Commercial Invoice <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        value={bulkInvoiceNumber}
                        onChange={(e) => {
                          setBulkInvoiceNumber(e.target.value);
                          updateSavedBulkValues({ invoiceNumber: e.target.value });
                        }}
                        placeholder="e.g. INV-2024-8841"
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Supplier Invoice Date <span className="text-red-500">*</span></label>
                      <input
                        type="date"
                        required
                        value={bulkInvoiceDate}
                        onChange={(e) => {
                          setBulkInvoiceDate(e.target.value);
                          updateSavedBulkValues({ invoiceDate: e.target.value });
                        }}
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Invoice Amount ({po.currency || po.items?.find(i => selectedItemIds.includes(i.id))?.currency || 'USD'}) <span className="text-red-500">*</span></label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        required
                        value={bulkInvoiceAmount}
                        onChange={(e) => {
                          setBulkInvoiceAmount(e.target.value);
                          updateSavedBulkValues({ invoiceAmount: e.target.value });
                        }}
                        placeholder="e.g. 45000"
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">SIMS Status (Shipment-wide)</label>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const val = bulkSims === 'Done' ? '' : 'Done';
                            setBulkSims(val);
                            updateSavedBulkValues({ sims: val });
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                            bulkSims === 'Done'
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50 hover:border-emerald-400'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Done</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const val = bulkSims === 'Not Required' ? '' : 'Not Required';
                            setBulkSims(val);
                            updateSavedBulkValues({ sims: val });
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                            bulkSims === 'Not Required'
                              ? 'bg-slate-700 text-white border-slate-700 shadow-sm'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100 hover:border-slate-400'
                          }`}
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Not Required</span>
                        </button>
                        {bulkSims && (
                          <span className="text-[11px] font-semibold text-slate-500 ml-2">
                            Applied to entire shipment: <strong className="text-slate-800">{bulkSims}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* MODE: RECEIVE FIELDS */}
              {bulkMode === 'RECEIVE' && (
                <div className="space-y-4">
                  {/* Linked Lot & Container Info Badge */}
                  <div className="p-3 bg-emerald-100/70 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-900 font-bold">Assigned Lot:</span>
                      <span className="font-mono font-bold bg-white px-2 py-0.5 rounded text-emerald-700 border border-emerald-200">
                        {bulkLotNumber || 'Pending'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-900 font-bold">Container:</span>
                      <span className="font-mono font-bold bg-white px-2 py-0.5 rounded text-emerald-700 border border-emerald-200">
                        {bulkContainerNo || '—'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-900 font-bold">Invoice:</span>
                      <span className="font-bold bg-white px-2 py-0.5 rounded text-emerald-700 border border-emerald-200">
                        {bulkInvoiceNumber || '—'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-emerald-50/30 p-4 rounded-xl border border-emerald-100">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Warehouse Location *</label>
                      <input
                        type="text"
                        required
                        value={bulkWarehouseLocation}
                        onChange={(e) => {
                          setBulkWarehouseLocation(e.target.value);
                          updateSavedBulkValues({ warehouseLocation: e.target.value });
                        }}
                        placeholder="e.g. Nhava Sheva Warehouse"
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Date of Warehouse Receipt *</label>
                      <input
                        type="date"
                        required
                        value={bulkInvoiceDate}
                        onChange={(e) => {
                          setBulkInvoiceDate(e.target.value);
                          updateSavedBulkValues({ invoiceDate: e.target.value });
                        }}
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">Warehouse Remarks / Inspection Notes</label>
                      <input
                        type="text"
                        value={bulkRemarks}
                        onChange={(e) => {
                          setBulkRemarks(e.target.value);
                          updateSavedBulkValues({ remarks: e.target.value });
                        }}
                        placeholder="e.g. Bundles unloaded at Main Warehouse, visual inspection verified OK"
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Selected Items Breakdown Table */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Selected Items ({selectedItemIds.length}) & Quantities
                </label>
                <div className="border border-slate-200 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 sticky top-0 border-b border-slate-200">
                      {bulkMode === 'SHIP' ? (
                        <tr>
                          <th className="py-2 px-3 font-semibold text-slate-600">Line</th>
                          <th className="py-2 px-3 font-semibold text-slate-600">Material Spec</th>
                          <th className="py-2 px-3 font-semibold text-slate-600 text-right">Dispatch Qty</th>
                          <th className="py-2 px-3 font-semibold text-slate-600">Heat Number (Item-wise)</th>
                          <th className="py-2 px-3 font-semibold text-slate-600">HSN Code</th>
                        </tr>
                      ) : (
                        <tr>
                          <th className="py-2 px-3 font-semibold text-slate-600">Line</th>
                          <th className="py-2 px-3 font-semibold text-slate-600">Grade & Dimensions</th>
                          <th className="py-2 px-3 font-semibold text-slate-600 text-center">Status</th>
                          <th className="py-2 px-3 font-semibold text-slate-600 text-right">Ordered</th>
                          <th className="py-2 px-3 font-semibold text-slate-600 text-right">Pieces (pc)</th>
                          {bulkMode === 'UPDATE' && (
                            <th className="py-2 px-3 font-semibold text-slate-600 text-right">
                              Price ({po.currency || 'USD'}/MT)
                            </th>
                          )}
                          <th className="py-2 px-3 font-semibold text-slate-600 text-right">
                            {bulkMode === 'READY' ? 'Ready Qty (KG)' : bulkMode === 'RECEIVE' ? 'Warehouse Qty' : 'Current Qty'}
                          </th>
                        </tr>
                      )}
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedItemIds.map(itemId => {
                        const item = po.items?.find(i => i.id === itemId);
                        if (!item) return null;
                        const qtyVal = bulkItemQuantities[itemId] !== undefined 
                          ? bulkItemQuantities[itemId] 
                          : (item.actionable_pending_qty ?? item.balance_quantity ?? item.ordered_quantity);
                        const piecesVal = bulkItemPieces[itemId] !== undefined
                          ? bulkItemPieces[itemId]
                          : (Number(item.pieces) || 1);

                        if (bulkMode === 'SHIP') {
                          const itemHeat = bulkItemHeatNos[itemId] !== undefined ? bulkItemHeatNos[itemId] : (item.heat_no || '');
                          const itemSims = bulkItemSims[itemId] !== undefined ? bulkItemSims[itemId] : (item.sims || 'Not Required');
                          const itemHsn = bulkItemHsnCodes[itemId] !== undefined ? bulkItemHsnCodes[itemId] : (item.hsn_code || '');

                          return (
                            <tr key={item.id} className="hover:bg-slate-50/60">
                              <td className="py-2 px-3 font-mono font-bold text-slate-500">#{item.line_number}</td>
                              <td className="py-2 px-3">
                                <span className="font-bold text-slate-800">{item.grade_code}</span>
                                <span className="text-slate-400 block text-[10px]">
                                  {item.diameter_width} x {item.thickness || '—'} x {item.length || '—'} mm
                                </span>
                              </td>
                              <td className="py-2 px-3 text-right">
                                <span className="font-bold text-slate-800 block">
                                  {formatWeight(item.ready_quantity || item.received_quantity || item.ordered_quantity)}
                                </span>
                                <span className="font-mono text-[10px] text-slate-500 block">
                                  {piecesVal} pcs
                                </span>
                              </td>
                              <td className="py-2 px-3">
                                <input
                                  type="text"
                                  value={itemHeat}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setBulkItemHeatNos(prev => ({ ...prev, [itemId]: val }));
                                  }}
                                  placeholder="e.g. H-8831"
                                  className="w-32 p-1.5 bg-white border border-slate-300 rounded font-mono text-xs focus:ring-1 focus:ring-indigo-500"
                                />
                              </td>
                              <td className="py-2 px-3">
                                <input
                                  type="text"
                                  value={itemHsn}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setBulkItemHsnCodes(prev => ({ ...prev, [itemId]: val }));
                                  }}
                                  placeholder="e.g. 722830"
                                  className="w-28 p-1.5 bg-white border border-slate-300 rounded font-mono text-xs focus:ring-1 focus:ring-indigo-500"
                                />
                              </td>
                            </tr>
                          );
                        }

                        return (
                          <tr key={item.id} className="hover:bg-slate-50/60">
                            <td className="py-2 px-3 font-mono font-bold text-slate-500">#{item.line_number}</td>
                            <td className="py-2 px-3">
                              <span className="font-bold text-slate-800">{item.grade_code}</span>
                              <span className="text-slate-400 block text-[10px]">
                                {item.diameter_width} x {item.thickness || '—'} x {item.length || '—'} mm
                              </span>
                            </td>
                            <td className="py-2 px-3 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getStatusBadgeClass(item.status || 'Open')}`}>
                                {item.status || 'Open'}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-right font-medium text-slate-600">
                              {formatWeight(item.ordered_quantity)}
                            </td>
                            <td className="py-2 px-3 text-right">
                              {bulkMode === 'READY' ? (
                                <input
                                  type="number"
                                  min="1"
                                  step="1"
                                  value={piecesVal || ''}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10) || 1;
                                    setBulkItemPieces(prev => ({ ...prev, [itemId]: val }));
                                  }}
                                  placeholder="pc"
                                  className="w-20 p-1.5 bg-white border border-slate-300 rounded font-bold text-right text-xs focus:ring-1 focus:ring-blue-500"
                                />
                              ) : (
                                <span className="font-mono font-semibold text-slate-700">
                                  {piecesVal} pcs
                                </span>
                              )}
                            </td>
                            {bulkMode === 'UPDATE' && (
                              <td className="py-2 px-3 text-right">
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={bulkItemPrices[itemId] ?? ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setBulkItemPrices(prev => ({ ...prev, [itemId]: val }));
                                  }}
                                  placeholder="0.00"
                                  className="w-24 p-1.5 bg-white border border-slate-300 rounded font-mono font-bold text-right text-xs focus:ring-1 focus:ring-blue-500"
                                />
                              </td>
                            )}
                            <td className="py-2 px-3 text-right">
                              {bulkMode === 'READY' ? (
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={qtyVal || ''}
                                  onChange={(e) => {
                                    const val = parseFloat(e.target.value) || 0;
                                    setBulkItemQuantities(prev => ({ ...prev, [itemId]: val }));
                                  }}
                                  className="w-28 p-1.5 bg-white border border-slate-300 rounded font-bold text-right text-xs focus:ring-1 focus:ring-blue-500"
                                />
                              ) : (
                                <span className="font-bold text-slate-800">
                                  {formatWeight(
                                    bulkMode === 'RECEIVE'
                                      ? (item.received_quantity || item.ready_quantity || item.ordered_quantity)
                                      : (item.ready_quantity || item.ordered_quantity)
                                  )}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Total Summary */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-semibold text-slate-600">
                  {bulkMode === 'READY' && 'Total Bulk Ready Material:'}
                  {bulkMode === 'SHIP' && 'Total Weight to Dispatch:'}
                  {bulkMode === 'RECEIVE' && 'Total Quantity to Receive at Warehouse:'}
                  {bulkMode === 'UPDATE' && 'Total Selected Items Weight:'}
                </span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs bg-white px-2 py-1 rounded border border-slate-200 text-slate-700 font-bold" title="Total Pieces">
                    {selectedItemIds.reduce((sum, itemId) => {
                      const it = po.items?.find(i => i.id === itemId);
                      const pcs = bulkItemPieces[itemId] !== undefined ? bulkItemPieces[itemId] : (Number(it?.pieces) || 1);
                      return sum + pcs;
                    }, 0)} PCS
                  </span>
                  <span className="font-bold font-mono text-sm text-blue-700">
                    {formatWeight(
                      selectedItemIds.reduce((sum, itemId) => {
                        const it = po.items?.find(i => i.id === itemId);
                        if (bulkMode === 'READY') {
                          const val = bulkItemQuantities[itemId] !== undefined 
                            ? bulkItemQuantities[itemId] 
                            : (it?.actionable_pending_qty ?? it?.balance_quantity ?? it?.ordered_quantity ?? 0);
                          return sum + (Number(val) || 0);
                        }
                        return sum + (Number(it?.ready_quantity || it?.ordered_quantity) || 0);
                      }, 0)
                    )}
                  </span>
                </div>
              </div>

              {bulkError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-600 flex-shrink-0" />
                  <span>{bulkError}</span>
                </div>
              )}

              </div>

              {/* Pinned Desktop-Friendly Actions */}
              <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsBulkReceiptOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingBulk}
                  className={`px-5 py-2 text-white font-bold rounded-lg shadow-sm transition-colors disabled:opacity-50 ${
                    bulkMode === 'READY'
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : bulkMode === 'SHIP'
                      ? 'bg-indigo-600 hover:bg-indigo-700'
                      : bulkMode === 'RECEIVE'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-slate-800 hover:bg-slate-900'
                  }`}
                >
                  {isSubmittingBulk 
                    ? 'Processing...' 
                    : bulkMode === 'READY'
                    ? 'Record Ready to Ship'
                    : bulkMode === 'SHIP'
                    ? 'Confirm Maritime Dispatch (In Transit)'
                    : bulkMode === 'RECEIVE'
                    ? 'Confirm Physical Warehouse Receipt'
                    : 'Save Bulk Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Individual Receipt Modal */}
      <EditReceiptModal
        isOpen={!!editingReceipt}
        receipt={editingReceipt}
        onClose={() => setEditingReceipt(null)}
        onReceiptUpdated={() => {
          setDataVersion(v => v + 1);
          setEditingReceipt(null);
        }}
      />

      {/* Delete Individual Receipt Confirmation Modal */}
      {deletingReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Delete Physical Receipt?</h3>
                <p className="text-xs text-slate-500">Receipt #{deletingReceipt.receipt_number}</p>
              </div>
            </div>

            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs space-y-2 text-rose-800">
              <p>
                Are you sure you want to delete receipt <strong>{deletingReceipt.receipt_number}</strong> for{' '}
                <strong>{formatWeight(deletingReceipt.received_quantity)}</strong> against PO{' '}
                <strong>{deletingReceipt.po_number}</strong>?
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-rose-700">
                <li>Deducts <strong>{formatWeight(deletingReceipt.received_quantity)}</strong> from Lot <strong>{deletingReceipt.lot_number}</strong></li>
                <li>Restores <strong>{formatWeight(deletingReceipt.received_quantity)}</strong> pending balance on PO item</li>
                <li>Removes the corresponding inventory ledger transaction</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingReceipt(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteReceipt(deletingReceipt)}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-colors"
              >
                Yes, Delete Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shipment Details Modal (Ready to Ship -> In Transit) */}
      {shippingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500 text-white">
                  <Ship className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">
                    Shipment Dispatch Details — Item #{shippingItem.line_number}
                  </h3>
                  <p className="text-xs text-slate-400">
                    PO {po.po_number} • {shippingItem.grade_code} • Lot: {shippingItem.lot_number || `LOT-${po.po_number}`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShippingItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitShipment} className="p-6 space-y-4 text-xs text-slate-700">
              {shipmentError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                  <span>{shipmentError}</span>
                </div>
              )}

              {/* Cargo Summary Banner */}
              <div className="grid grid-cols-3 gap-3 p-3 bg-amber-50/60 border border-amber-200 rounded-xl text-center">
                <div>
                  <span className="text-[10px] text-amber-700 font-bold uppercase block">Material</span>
                  <span className="font-bold text-slate-900">{shippingItem.grade_code} {shippingItem.section_name}</span>
                </div>
                <div>
                  <span className="text-[10px] text-amber-700 font-bold uppercase block">Cargo Weight</span>
                  <span className="font-bold text-emerald-700">
                    {formatWeight(shippingItem.ready_quantity || shippingItem.received_quantity || shippingItem.ordered_quantity)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-amber-700 font-bold uppercase block">Target Port</span>
                  <span className="font-bold text-slate-800">{shipPort || 'N.S.'}</span>
                </div>
              </div>

              {/* Date of Shipment & ETA (sea port) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Date of Shipment *
                  </label>
                  <input
                    type="date"
                    required
                    value={shipmentDate}
                    onChange={(e) => setShipmentDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Vessel Bill of Lading (BL) / Departure date</span>
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    ETA (sea port) *
                  </label>
                  <input
                    type="date"
                    required
                    value={etaSeaport}
                    onChange={(e) => setEtaSeaport(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Estimated arrival date at sea port of discharge</span>
                </div>
              </div>

              {/* Heat, SIMS & HSN Code */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Heat Number (Heat)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. HT-2024-9881 / 67210"
                    value={heatNo}
                    onChange={(e) => setHeatNo(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Mill MTC heat melt identification</span>
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    SIMS Filing Status
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setSims(sims === 'Done' ? '' : 'Done')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                        sims === 'Done'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50 hover:border-emerald-400'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Done</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSims(sims === 'Not Required' ? '' : 'Not Required')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                        sims === 'Not Required'
                          ? 'bg-slate-700 text-white border-slate-700 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100 hover:border-slate-400'
                      }`}
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Not Required</span>
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">SIMS filing done or not required</span>
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    HSN Code (Item-wise)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 722830 / 722540"
                    value={shipHsnCode}
                    onChange={(e) => setShipHsnCode(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Customs tariff classification</span>
                </div>
              </div>

              {/* Container Number & Port of Load */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Container Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. MSKU1234567 / TGHU89210"
                    value={shipContainerNo}
                    onChange={(e) => setShipContainerNo(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">20ft / 40ft container number</span>
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Port of Load (POL) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Shanghai / Ningbo / Hamburg"
                    value={shipPortOfLoading}
                    onChange={(e) => setShipPortOfLoading(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Origin loading port</span>
                </div>
              </div>

              {/* Container Type & No. of Containers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Container Type (Cntr)
                  </label>
                  <select
                    value={shipContainerType}
                    onChange={(e) => setShipContainerType(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="20ft">20ft Heavy / GP</option>
                    <option value="40ft">40ft GP</option>
                    <option value="40HC">40ft High Cube (40HC)</option>
                    <option value="LCL">LCL (Less than Container)</option>
                    <option value="Breakbulk">Breakbulk / Loose</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    No. of Containers
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="1"
                    value={shipContainerCount}
                    onChange={(e) => setShipContainerCount(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Forwarder Name & Invoice Amount */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Freight Forwarder Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Kuehne+Nagel, DHL, Expeditors"
                    value={shipForwarderName}
                    onChange={(e) => setShipForwarderName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Freight / logistics agent</span>
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Invoice Amount ({shippingItem?.currency || po?.currency || 'USD'}) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    placeholder="e.g. 45000"
                    value={shipInvoiceAmount}
                    onChange={(e) => setShipInvoiceAmount(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Supplier invoice total value</span>
                </div>
              </div>

              {/* Supplier Commercial Invoice No. & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Supplier Commercial Invoice <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. INV-2024-8841"
                    value={shipInvoiceNumber}
                    onChange={(e) => setShipInvoiceNumber(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Supplier Invoice Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={shipInvoiceDate}
                    onChange={(e) => setShipInvoiceDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Delivery Terms & Port */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Delivery Terms (Incoterms)
                  </label>
                  <select
                    value={shipDeliveryTerms}
                    onChange={(e) => setShipDeliveryTerms(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="FOB">FOB (Free on Board)</option>
                    <option value="CFR">CFR (Cost and Freight)</option>
                    <option value="CIF">CIF (Cost, Insurance & Freight)</option>
                    <option value="Ex-Works">Ex-Works</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Destination / Port of Discharge
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Nhava Sheva (N.S.)"
                    value={shipPort}
                    onChange={(e) => setShipPort(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Payment Terms */}
              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Payment Terms
                </label>
                <select
                  value={isShipCustomPaymentTerms ? 'Custom...' : (STANDARD_PAYMENT_TERMS.includes(shipPaymentTerms) ? shipPaymentTerms : 'Custom...')}
                  onChange={(e) => {
                    if (e.target.value === 'Custom...') {
                      setIsShipCustomPaymentTerms(true);
                    } else {
                      setIsShipCustomPaymentTerms(false);
                      setShipPaymentTerms(e.target.value);
                    }
                  }}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  {STANDARD_PAYMENT_TERMS.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                {isShipCustomPaymentTerms && (
                  <input
                    type="text"
                    placeholder="Enter custom payment terms"
                    value={shipPaymentTerms}
                    onChange={(e) => setShipPaymentTerms(e.target.value)}
                    className="mt-1.5 w-full p-2.5 bg-white border border-blue-400 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                )}
              </div>

              {/* Notice */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-800 text-[11px] leading-relaxed">
                Saving shipment details will set this item to <strong>In Transit</strong> and automatically sync it to the <strong>In-Transit Stock</strong> board with vessel ETA.
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShippingItem(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingShipment}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-sm transition-colors disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Ship className="h-4 w-4" />
                  <span>{isSubmittingShipment ? 'Saving...' : 'Confirm & Set In Transit'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Receive Cargo Modal (In Transit -> Received) */}
      {receivingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-600 text-white">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">
                    Confirm Cargo Receipt — Item #{receivingItem.line_number}
                  </h3>
                  <p className="text-xs text-slate-400">
                    PO {po.po_number} • {receivingItem.grade_code} • Port Arrival to Warehouse
                  </p>
                </div>
              </div>
              <button
                onClick={() => setReceivingItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReceive} className="p-6 space-y-4 text-xs text-slate-700">
              {receiveError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                  <span>{receiveError}</span>
                </div>
              )}

              {/* Cargo Details Card */}
              <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-emerald-800 font-semibold">Material Item:</span>
                  <span className="font-bold text-slate-900">{receivingItem.grade_code} ({receivingItem.section_name})</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-emerald-800 font-semibold">Lot Number:</span>
                  <span className="font-mono font-bold text-slate-900">{receivingItem.lot_number || `LOT-${po.po_number}`}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-emerald-800 font-semibold">Cargo Weight:</span>
                  <span className="font-mono font-bold text-emerald-700 text-sm">
                    {formatWeight(receivingItem.ready_quantity || receivingItem.received_quantity || receivingItem.ordered_quantity)}
                  </span>
                </div>
                {receivingItem.date_of_shipment && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-emerald-800 font-semibold">Shipment Date:</span>
                    <span className="text-slate-700">{formatDate(receivingItem.date_of_shipment)}</span>
                  </div>
                )}
                {receivingItem.eta_seaport && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-emerald-800 font-semibold">Port ETA:</span>
                    <span className="text-slate-700">{formatDate(receivingItem.eta_seaport)}</span>
                  </div>
                )}
              </div>

              {/* Receipt Date & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Receipt Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={receiveDate}
                    onChange={(e) => setReceiveDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Warehouse Location
                  </label>
                  <input
                    type="text"
                    value={receiveLocation}
                    onChange={(e) => setReceiveLocation(e.target.value)}
                    placeholder="e.g. Nhava Sheva Warehouse"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 text-[11px] leading-relaxed">
                Confirming receipt transitions the item status to <strong>Received</strong>, moves the cargo in Incoming Stock to <strong>Received Stock (INCOMING CLOSE)</strong>, and registers available physical inventory in the warehouse.
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReceivingItem(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReceive}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm transition-colors disabled:opacity-50 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{isSubmittingReceive ? 'Processing...' : 'Confirm Receipt'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Line Item Modal */}
      {isEditItemOpen && editingItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 animate-in fade-in zoom-in-95 my-6 max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between border-b pb-3 shrink-0">
              <div className="flex items-center gap-2 text-blue-600">
                <Pencil className="h-5 w-5" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Edit Line Item #{editingItem.line_number} — PO {po?.po_number}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Update material specifications, ordered weight, price, logistics, and compliance
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditItemOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItemEdits} className="space-y-4 text-xs text-slate-700 overflow-y-auto flex-1 pr-1">
              {editItemError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{editItemError}</span>
                </div>
              )}

              {/* 1. Material Specifications */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                <span className="font-bold text-slate-900 block text-xs uppercase tracking-wider">
                  1. Material Specifications
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Steel Grade *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 1.2311"
                      value={editItemGrade}
                      onChange={(e) => setEditItemGrade(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Doc Grade Alias</label>
                    <input
                      type="text"
                      placeholder="e.g. 1.2312"
                      value={editItemGradeDoc}
                      onChange={(e) => setEditItemGradeDoc(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Section</label>
                    <select
                      value={editItemSection}
                      onChange={(e) => setEditItemSection(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 font-medium"
                    >
                      <option value="Plate">Plate</option>
                      <option value="Round">Round</option>
                      <option value="FLAT">FLAT</option>
                      <option value="Block">Block</option>
                      <option value="Square">Square</option>
                      <option value="Hex">Hex</option>
                      <option value="Pending">Pending / TBD</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Heat Treatment</label>
                    <input
                      type="text"
                      placeholder="Annealed / Q+T"
                      value={editItemTreatment}
                      onChange={(e) => setEditItemTreatment(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Condition</label>
                    <input
                      type="text"
                      placeholder="e.g. BLACK ROLLED / BRIGHT"
                      value={editItemCondition}
                      onChange={(e) => setEditItemCondition(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Diameter / Width (mm)</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="e.g. 250"
                      value={editItemDia}
                      onChange={(e) => setEditItemDia(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Thickness (mm)</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="e.g. 50"
                      value={editItemThickness}
                      onChange={(e) => setEditItemThickness(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Length (mm)</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="e.g. 3000"
                      value={editItemLength}
                      onChange={(e) => setEditItemLength(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Quantities & Commercials */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                <span className="font-bold text-slate-900 block text-xs uppercase tracking-wider">
                  2. Quantities & Commercials
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Ordered Qty (KG) *</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={editItemQty}
                      onChange={(e) => setEditItemQty(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold text-blue-700 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Pieces (pc)</label>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      value={editItemPieces}
                      onChange={(e) => setEditItemPieces(e.target.value)}
                      placeholder="1"
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Price / KG</label>
                    <input
                      type="number"
                      step="any"
                      value={editItemPrice}
                      onChange={(e) => setEditItemPrice(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Currency</label>
                    <select
                      value={editItemCurrency}
                      onChange={(e) => setEditItemCurrency(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="INR">INR (₹)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 3. Logistics & Identification */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                <span className="font-bold text-slate-900 block text-xs uppercase tracking-wider">
                  3. Logistics & Identification
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Lot Number</label>
                    <input
                      type="text"
                      placeholder="e.g. LOT-24-001"
                      value={editItemLot}
                      onChange={(e) => setEditItemLot(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Container Number</label>
                    <input
                      type="text"
                      placeholder="e.g. MSKU1234567"
                      value={editItemContainer}
                      onChange={(e) => setEditItemContainer(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Port of Load (POL)</label>
                    <input
                      type="text"
                      placeholder="e.g. Shanghai"
                      value={editItemPOL}
                      onChange={(e) => setEditItemPOL(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Discharge Port</label>
                    <input
                      type="text"
                      value={editItemDestPort}
                      onChange={(e) => setEditItemDestPort(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Compliance & Metallurgy */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                <span className="font-bold text-slate-900 block text-xs uppercase tracking-wider">
                  4. Compliance & Metallurgy
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">Heat Number</label>
                    <input
                      type="text"
                      placeholder="e.g. H-8831"
                      value={editItemHeatNo}
                      onChange={(e) => setEditItemHeatNo(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">SIMS Status</label>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditItemSims(editItemSims === 'Done' ? 'Not Required' : 'Done')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                          editItemSims === 'Done'
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-emerald-50'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Done</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditItemSims(editItemSims === 'Not Required' ? 'Done' : 'Not Required')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                          editItemSims === 'Not Required'
                            ? 'bg-slate-700 text-white border-slate-700 shadow-sm'
                            : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                        }`}
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Not Required</span>
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-800">HSN Code</label>
                    <input
                      type="text"
                      placeholder="e.g. 722830 / 722540"
                      value={editItemHsnCode}
                      onChange={(e) => setEditItemHsnCode(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* 5. Status, Terms & Remarks */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Item Status</label>
                  <select
                    value={editItemStatus}
                    onChange={(e) => setEditItemStatus(e.target.value as ItemStatus)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 font-medium"
                  >
                    <option value="Open">Open</option>
                    <option value="Ready to Ship">Ready to Ship</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Received">Received</option>
                    <option value="Closed — Short Received">Closed — Short Received</option>
                    <option value="Closed — Balance Carried Forward">Closed — Balance Carried Forward</option>
                    <option value="Closed — Balance Resolved">Closed — Balance Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Delivery Terms</label>
                  <input
                    type="text"
                    value={editItemDeliveryTerms}
                    onChange={(e) => setEditItemDeliveryTerms(e.target.value)}
                    placeholder="FOB / CIF / CFR"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-800">Expected Delivery Date</label>
                  <input
                    type="date"
                    value={editItemExpDelivery}
                    onChange={(e) => setEditItemExpDelivery(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block font-semibold mb-1 text-slate-800">Item Remarks / Specs Notes</label>
                  <input
                    type="text"
                    placeholder="Special requirements, inspection criteria, etc."
                    value={editItemRemarks}
                    onChange={(e) => setEditItemRemarks(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t">
                {!isViewer && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete item #${editingItem.line_number}?`)) {
                        dataStore.deletePurchaseOrderItem(po.id, editingItem.id);
                        setIsEditItemOpen(false);
                        setEditingItem(null);
                        loadData();
                        setDataVersion(v => v + 1);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete Item</span>
                  </button>
                )}
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setIsEditItemOpen(false)}
                    className="px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>Save Item Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
