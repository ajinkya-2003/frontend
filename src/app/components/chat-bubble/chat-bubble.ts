import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-chat-bubble',
  imports: [],
  template: `
    <div class="bubble" [class.bot]="from==='bot'" [class.user]="from==='user'">
      <span class="av">{{ from === 'bot' ? '🤖' : '👤' }}</span>
      <div class="txt"
           [class.error]="type==='error'"
           [class.success]="type==='success'">{{ text }}</div>
    </div>
  `,
  styles: [`
    .bubble { display:flex; align-items:flex-start; gap:.5rem; margin:.4rem 0; }
    .bubble.user { flex-direction:row-reverse; }
    .av { font-size:1.1rem; flex-shrink:0; margin-top:.1rem; }
    .txt {
      background:#eef2ff; padding:.45rem .8rem;
      border-radius:8px; font-size:.9rem; line-height:1.5; max-width:88%;
    }
    .bubble.user .txt { background:#f0fdf4; }
    .txt.error   { background:#fef2f2; color:#991b1b; }
    .txt.success { background:#f0fdf4; color:#166534; }
  `]
})
export class ChatBubble {
  @Input() from: 'bot' | 'user' = 'bot';
  @Input() text  = '';
  @Input() type  = '';
}
