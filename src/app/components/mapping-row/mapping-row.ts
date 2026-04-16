import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgFor, SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MappingRow as MappingRowModel } from '../../services/api';

@Component({
  selector: 'app-mapping-row',
  imports: [NgFor, SlicePipe, FormsModule],
  template: `
    <div class="row" [class.excluded]="!row.accepted">
      <code class="tag">{{ row.erp_field }}</code>
      <span class="arr">→</span>
      <select [(ngModel)]="row.osp_field" (ngModelChange)="emit()" class="sel">
        <option [ngValue]="null">— skip —</option>
        <option *ngFor="let f of fields" [value]="f">{{ f }}</option>
      </select>
      <span class="badge" [class]="'c-' + row.confidence">{{ row.confidence }}</span>
      <span class="note" [title]="row.notes">
        {{ (row.notes || '') | slice:0:55 }}{{ (row.notes?.length || 0) > 55 ? '…' : '' }}
      </span>
      <input type="checkbox" [(ngModel)]="row.accepted" (ngModelChange)="emit()" title="Include this field" />
    </div>
  `,
  styles: [`
    .row {
      display: grid;
      grid-template-columns: 180px 20px 1fr 80px 1fr 30px;
      gap: .4rem; align-items: center;
      padding: .4rem .5rem; border-bottom: 1px solid #f3f4f6;
    }
    .row.excluded { opacity: .35; }
    .tag {
      background: #f1f5f9; padding: .12rem .4rem;
      border-radius: 4px; font-size: .78rem; word-break: break-all;
    }
    .arr  { text-align:center; color:#9ca3af; }
    .sel  { width:100%; padding:.28rem; border:1px solid #d1d5db; border-radius:4px; font-size:.82rem; }
    .badge { padding:.12rem .45rem; border-radius:10px; font-size:.72rem; font-weight:700; text-align:center; }
    .c-high   { background:#dcfce7; color:#166534; }
    .c-medium { background:#fef9c3; color:#854d0e; }
    .c-low    { background:#fee2e2; color:#991b1b; }
    .note { font-size:.78rem; color:#6b7280; overflow:hidden; }
  `]
})
export class MappingRowComponent {
  @Input() row!:    MappingRowModel;
  @Input() fields:  string[] = [];
  @Output() rowChange = new EventEmitter<MappingRowModel>();
  emit() { this.rowChange.emit({ ...this.row }); }
}
