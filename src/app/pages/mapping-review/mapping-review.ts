import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, MappingRow } from '../../services/api';
import { SessionService } from '../../services/session';
import { MappingRowComponent } from '../../components/mapping-row/mapping-row';

@Component({
  selector: 'app-mapping-review',
  imports: [CommonModule, FormsModule, MappingRowComponent],
  templateUrl: './mapping-review.html',
})
export class MappingReview implements OnInit {
  entities:   string[]    = [];
  current     = '';
  rows:       MappingRow[] = [];
  confirmed   = new Set<string>();
  loading     = false;
  saving      = false;
  error       = '';
  rollup      = false;
  rollupField = '';
  zeroQty     = 'close_via_patch';
  ospFields:  string[] = [];

  constructor(
    private api: ApiService,
    private svc: SessionService,
    private r:   Router,
  ) {}

  ngOnInit() {
    const s         = this.svc.state;
    this.entities   = s.entities || [];
    this.rollup     = s.session_state?.['customer_ship_to_rollup'] || false;

    this.api.getSchema().subscribe((sc: any) => {
      const all = new Set<string>();
      Object.values(sc).forEach((g: any) => Object.keys(g).forEach((k: string) => all.add(k)));
      this.ospFields = [...all].sort();
    });

    if (this.entities.length) this.select(this.entities[0]);
  }

  select(e: string) {
    this.current = e;
    this.error   = '';
    const existing = this.svc.state.confirmed_mappings?.[e];
    if (existing) { this.rows = [...existing] as MappingRow[]; return; }
    this.load(e);
  }

  load(e: string) {
    this.loading = true;
    this.rows    = [];
    this.api.proposeMapping(this.svc.state.id!, e).subscribe({
      next: (res: any) => {
        this.rows    = (res.proposal || []).map((r: MappingRow) => ({
          ...r, accepted: r.confidence === 'high',
        }));
        this.loading = false;
      },
      error: (err: string) => { this.loading = false; this.error = err; },
    });
  }

  rePropose()               { this.load(this.current); }
  update(i: number, r: MappingRow) { this.rows[i] = r; }
  get erpFields()           { return this.rows.map(r => r.erp_field); }
  isOk(e: string)           { return this.confirmed.has(e); }
  get allOk()               { return this.entities.length > 0 && this.entities.every(e => this.confirmed.has(e)); }

  confirm() {
    this.saving   = true;
    this.error    = '';
    const sid     = this.svc.state.id!;
    const pending = this.entities.filter(e => !this.confirmed.has(e));
    const isLast  = pending.length === 1 && pending[0] === this.current;
    const accepted = this.rows.filter(r => r.accepted !== false);

    this.svc.update({
      session_state: {
        ...this.svc.state.session_state,
        customer_ship_to_rollup: this.rollup,
        zero_qty_handling:       this.zeroQty,
      },
    });

    this.api.confirmMappings(sid, this.current, accepted, isLast).subscribe({
      next: (res: any) => {
        this.confirmed.add(this.current);
        this.svc.update({ confirmed_mappings: res.confirmed_mappings });
        this.saving = false;
        const next  = this.entities.find(e => !this.confirmed.has(e));
        if (next) this.select(next);
      },
      error: (e: string) => { this.saving = false; this.error = e; },
    });
  }

  go() { this.r.navigate(['/codegen']); }
}
