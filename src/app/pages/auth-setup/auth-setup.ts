import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api';
import { SessionService } from '../../services/session';
import { ChatBubble } from '../../components/chat-bubble/chat-bubble';

const AUTH_TYPES = [
  { v:'session_cookie', l:'Session Cookie — SAP B1 / Obeer',
    fields:['TOKEN_URL','CompanyDB','UserName','Password'] },
  { v:'oauth2', l:'OAuth2 Client Credentials — BC / NBB / RG / Breww',
    fields:['TOKEN_URL','client_id','client_secret','scope','grant_type'] },
  { v:'bearer_static', l:'Static Bearer Token',     fields:['token'] },
  { v:'basic',         l:'Basic Auth',               fields:['username','password'] },
  { v:'api_key',       l:'API Key Header — DSD/Dear', fields:['header_name','api_key'] },
];

const ENTITIES = [
  { v:'buyers',      l:'Buyers / Business Partners' },
  { v:'products',    l:'Products / Items'            },
  { v:'orders',      l:'Orders / Sales Orders'       },
  { v:'order_lines', l:'Order Lines / Document Lines' },
];

const EP_HINTS: Record<string,string> = {
  buyers:      '/BusinessPartners or /customers',
  products:    '/Items or /items or /products',
  orders:      '/Orders or /salesOrders',
  order_lines: '(usually nested within orders)',
};

@Component({
  selector: 'app-auth-setup',
  imports: [CommonModule, FormsModule, ChatBubble],
  templateUrl: './auth-setup.html',
})
export class AuthSetup implements OnInit {
  step    = 0;
  loading = false;
  msgs:   { from:'bot'|'user'; text:string; type?:string }[] = [];
  probe:  Record<string,any> | null = null;

  authTypes = AUTH_TYPES;
  entities  = ENTITIES;
  epHints   = EP_HINTS;

  f: any = {
    name:'', url:'', authType:'', auth:{},
    entities:[], eps:{}, rollup: false,
  };

  constructor(
    private api: ApiService,
    private svc: SessionService,
    private r:   Router,
  ) {}

  ngOnInit() {
    this.bot("👋 Welcome! Let's onboard a new ERP integration. What's the name?");
  }

  get authFields(): string[] {
    return AUTH_TYPES.find(a => a.v === this.f.authType)?.fields || [];
  }

  next() {
    const msgs: Record<number,string> = {
      0: `Setting up "${this.f.name}". What is the base API URL?`,
      1: `Base URL saved. Which authentication method does this API use?`,
      2: `${this.f.authType} selected. Enter the credentials below.`,
      3: `Credentials saved securely. Which entities does this ERP expose?`,
      4: `Entities: ${this.f.entities.join(', ')}. Set the endpoint path for each.`,
      5: `Endpoints configured. Does this ERP need ship-to address rollup for buyers?`,
      6: `Ship-to rollup: ${this.f.rollup ? 'Yes' : 'No'}. Ready to probe the API!`,
    };
    if (msgs[this.step]) this.bot(msgs[this.step]);
    this.step++;
  }

  toggle(v: string) {
    const i = this.f.entities.indexOf(v);
    i >= 0 ? this.f.entities.splice(i, 1) : this.f.entities.push(v);
  }

  isSecret(field: string): boolean {
    return ['Password','password','client_secret','api_key','token'].includes(field);
  }

  probeAndSave() {
    this.loading = true;
    this.bot('🔍 Creating session and probing endpoints — up to 30 seconds…');

    const payload = {
      session: {
        integration_name: this.f.name,
        auth_type:        this.f.authType,
        base_url:         this.f.url,
        auth_config:      this.f.auth,
        endpoint_map:     this.f.eps,
        session_state: {
          entities:                this.f.entities,
          customer_ship_to_rollup: this.f.rollup,
        },
      },
      credentials: { ...this.f.auth },
    };

    this.api.createSession(payload).subscribe({
      next: (res: any) => {
        this.svc.update({ id: res.id, entities: this.f.entities, endpoint_map: this.f.eps });
        this.api.probeEndpoints(res.id).subscribe({
          next: (p: any) => {
            this.probe   = p.probe_results;
            this.loading = false;
            const allOk  = Object.values(this.probe!).every((r: any) => r.success);
            this.bot(
              allOk
                ? '✅ All endpoints live! Sample data ready for field mapping.'
                : '⚠️ Some endpoints failed — continue and fix in the YAML config.',
              allOk ? 'success' : ''
            );
            this.svc.update({ probe_results: this.probe! });
            this.step = 8;
          },
          error: (e: string) => { this.loading = false; this.bot('❌ Probe failed: ' + e, 'error'); },
        });
      },
      error: (e: string) => { this.loading = false; this.bot('❌ Session error: ' + e, 'error'); },
    });
  }

  go() { this.r.navigate(['/mapping']); }

  private bot(text: string, type = '') {
    this.msgs.push({ from: 'bot', text, type });
  }
}
