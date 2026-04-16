import { Component, OnInit } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';
import { ApiService, TestResult } from '../../services/api';
import { SessionService } from '../../services/session';

@Component({
  selector: 'app-code-preview',
  imports: [CommonModule, JsonPipe],
  templateUrl: './code-preview.html',
})
export class CodePreview implements OnInit {
  files:      Record<string, string> = {};
  selected    = '';
  generating  = false;
  loading     = false;
  testing     = false;
  error       = '';
  genMsg      = '';
  activeTab:  'code' | 'test' = 'code';
  testResult: TestResult | null = null;

  constructor(private api: ApiService, private svc: SessionService) {}

  ngOnInit() {
    const ex = this.svc.state.generated_files;
    if (ex && Object.keys(ex).length) {
      this.files    = ex;
      this.selected = Object.keys(ex)[0];
    }
    if (this.svc.state.test_results) {
      this.testResult = this.svc.state.test_results;
    }
  }

  get names()  { return Object.keys(this.files); }
  get dlUrl()  { return this.api.downloadUrl(this.svc.state.id!); }

  sections() {
    const p = this.names.filter(f => f.startsWith('providers/'));
    const t = this.names.filter(f => f.startsWith('trigger_service/'));
    const c = this.names.filter(f => f.endsWith('.yml') || f.endsWith('.md'));
    return [
      { l: 'Providers',      fs: p },
      { l: 'TriggerService', fs: t },
      { l: 'Config',         fs: c },
    ].filter(s => s.fs.length);
  }

  fname(f: string) { return f.split('/').pop() || f; }
  select(f: string) { this.selected = f; }

  generate() {
    this.generating = true;
    this.error      = '';
    const cycle = ['buyer.rb','product.rb','order.rb','transaction.rb',
                   'module.rb','publisher.rb','serializer.rb','adapter.rb',
                   'response_adapter.rb','meta.rb','validator.rb','config.yml'];
    let i = 0;
    const iv = setInterval(() => { this.genMsg = `⚙️  Writing ${cycle[i++ % cycle.length]}…`; }, 2500);

    this.api.generateCode(this.svc.state.id!).subscribe({
      next: (res: any) => {
        clearInterval(iv);
        this.files      = res.preview;
        this.generating = false;
        this.selected   = Object.keys(this.files)[0] || '';
        this.svc.update({ generated_files: this.files });
      },
      error: (e: string) => { clearInterval(iv); this.generating = false; this.error = e; },
    });
  }

  regen() {
    if (!this.selected) return;
    this.loading = true;
    this.error   = '';
    this.api.regenerateFile(this.svc.state.id!, this.selected).subscribe({
      next: (res: any) => {
        this.files[this.selected] = res.content;
        this.loading = false;
      },
      error: (e: string) => { this.loading = false; this.error = e; },
    });
  }

  runTest() {
    this.testing    = true;
    this.error      = '';
    this.testResult = null;
    this.api.testIntegration(this.svc.state.id!).subscribe({
      next: (res: any) => {
        this.testResult = res;
        this.testing    = false;
        this.svc.update({ test_results: res });
      },
      error: (e: string) => { this.testing = false; this.error = e; },
    });
  }

  copyFile() { navigator.clipboard.writeText(this.files[this.selected] || ''); }

  copyAll() {
    const txt = Object.entries(this.files)
      .map(([p, c]) => `# === ${p} ===\n${c}`)
      .join('\n\n');
    navigator.clipboard.writeText(txt);
  }
}
