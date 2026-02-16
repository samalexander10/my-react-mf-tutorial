import { Component, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

interface Trade {
  id: number;
  symbol: string;
  quantity: number;
  action: string;
}

interface TradeStats {
  symbol: string;
  totalBuy: number;
  totalSell: number;
  netPosition: number;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('Trade Analytics');
  protected readonly stats = signal<TradeStats[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadTrades();
  }

  private loadTrades() {
    this.http.get<Trade[]>('http://localhost:8080/trades')
      .subscribe({
        next: (trades) => {
          this.stats.set(this.calculateStats(trades));
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load trade data');
          this.loading.set(false);
          console.error('Error loading trades:', err);
        }
      });
  }

  private calculateStats(trades: Trade[]): TradeStats[] {
    const statsMap = new Map<string, TradeStats>();

    trades.forEach(trade => {
      if (!statsMap.has(trade.symbol)) {
        statsMap.set(trade.symbol, {
          symbol: trade.symbol,
          totalBuy: 0,
          totalSell: 0,
          netPosition: 0
        });
      }

      const stats = statsMap.get(trade.symbol)!;
      const qty = trade.quantity || 0;

      if (trade.action?.toUpperCase() === 'BUY') {
        stats.totalBuy += qty;
        stats.netPosition += qty;
      } else if (trade.action?.toUpperCase() === 'SELL') {
        stats.totalSell += qty;
        stats.netPosition -= qty;
      }
    });

    return Array.from(statsMap.values())
      .sort((a, b) => b.netPosition - a.netPosition);
  }
}
