/**
 * Phishing Detector
 *
 * 钓鱼站点检测
 */

import { AppStorage } from '../storage';

import type { PhishingCheckResult, PhishingSite } from './types';

// ============================================
// Constants
// ============================================
const STORAGE_KEY = 'security:phishing_list';
const LAST_UPDATE_KEY = 'security:phishing_last_update';

// 远程黑名单 URL（可配置）
const REMOTE_BLACKLIST_URL = 'https://raw.githubusercontent.com/MetaMask/eth-phishing-detect/master/src/config.json';

// 内置黑名单（硬编码的已知钓鱼站点）
const BUILTIN_BLACKLIST: PhishingSite[] = [
  // 常见钓鱼模式
  { pattern: 'metamask', type: 'domain', severity: 'high', description: 'MetaMask 钓鱼站点', addedAt: Date.now() },
  { pattern: 'uniswap-airdrop', type: 'domain', severity: 'critical', description: '假空投钓鱼', addedAt: Date.now() },
  { pattern: 'pancakeswap-v3', type: 'domain', severity: 'high', description: 'PancakeSwap 钓鱼', addedAt: Date.now() },
  { pattern: 'opensea-nft', type: 'domain', severity: 'high', description: 'OpenSea 钓鱼', addedAt: Date.now() },
  { pattern: 'claim-airdrop', type: 'domain', severity: 'critical', description: '空投钓鱼', addedAt: Date.now() },
  { pattern: 'free-nft', type: 'domain', severity: 'high', description: 'NFT 钓鱼', addedAt: Date.now() },
  { pattern: 'wallet-connect', type: 'domain', severity: 'high', description: 'WalletConnect 钓鱼', addedAt: Date.now() },
  { pattern: 'phantom-wallet', type: 'domain', severity: 'high', description: 'Phantom 钓鱼', addedAt: Date.now() },
];

// 可疑关键词列表
const SUSPICIOUS_KEYWORDS = [
  'airdrop',
  'claim',
  'free-nft',
  'giveaway',
  'bonus',
  'reward',
  'validate',
  'verify-wallet',
  'sync-wallet',
  'connect-wallet',
  'restore-wallet',
  'urgent',
  'limited-time',
];

// ============================================
// Phishing Detector Class
// ============================================
class PhishingDetector {
  private static instance: PhishingDetector;

  private blacklist: PhishingSite[] = [];
  private lastUpdate: number = 0;

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): PhishingDetector {
    if (!PhishingDetector.instance) {
      PhishingDetector.instance = new PhishingDetector();
    }
    return PhishingDetector.instance;
  }

  // ============================================
  // Storage
  // ============================================

  private loadFromStorage(): void {
    const stored = AppStorage.getObject<PhishingSite[]>(STORAGE_KEY);
    if (stored && stored.length > 0) {
      this.blacklist = stored;
    } else {
      this.blacklist = BUILTIN_BLACKLIST;
    }

    const lastUpdate = AppStorage.getString(LAST_UPDATE_KEY);
    if (lastUpdate) {
      this.lastUpdate = parseInt(lastUpdate, 10);
    }
  }

  private saveToStorage(): void {
    AppStorage.setObject(STORAGE_KEY, this.blacklist);
    AppStorage.setString(LAST_UPDATE_KEY, this.lastUpdate.toString());
  }

  // ============================================
  // Detection
  // ============================================

  /**
   * 检查 URL 是否是钓鱼站点
   */
  check(url: string): PhishingCheckResult {
    try {
      const parsedUrl = new URL(url);
      const hostname = parsedUrl.hostname.toLowerCase();

      // 1. 检查完全匹配
      for (const site of this.blacklist) {
        if (this.matchesSite(hostname, url, site)) {
          return {
            isPhishing: true,
            matchedRule: site,
            severity: site.severity,
            message: site.description || '此站点已被标记为钓鱼站点',
          };
        }
      }

      // 2. 检查可疑关键词
      const suspiciousKeyword = this.checkSuspiciousKeywords(hostname);
      if (suspiciousKeyword) {
        return {
          isPhishing: false, // 不确定是钓鱼，但可疑
          severity: 'medium',
          message: `此站点包含可疑关键词: ${suspiciousKeyword}`,
        };
      }

      // 3. 检查仿冒知名站点
      const impersonation = this.checkImpersonation(hostname);
      if (impersonation) {
        return {
          isPhishing: true,
          severity: 'high',
          message: impersonation,
        };
      }

      return { isPhishing: false };
    } catch {
      // URL 解析失败
      return { isPhishing: false };
    }
  }

  /**
   * 匹配站点规则
   */
  private matchesSite(hostname: string, url: string, site: PhishingSite): boolean {
    switch (site.type) {
      case 'domain':
        return hostname.includes(site.pattern.toLowerCase());
      case 'url':
        return url.toLowerCase().includes(site.pattern.toLowerCase());
      case 'regex':
        try {
          const regex = new RegExp(site.pattern, 'i');
          return regex.test(url);
        } catch {
          return false;
        }
      default:
        return false;
    }
  }

  /**
   * 检查可疑关键词
   */
  private checkSuspiciousKeywords(hostname: string): string | null {
    for (const keyword of SUSPICIOUS_KEYWORDS) {
      if (hostname.includes(keyword)) {
        return keyword;
      }
    }
    return null;
  }

  /**
   * 检查仿冒知名站点
   */
  private checkImpersonation(hostname: string): string | null {
    // 知名站点及其正确域名
    const knownSites: Record<string, string[]> = {
      uniswap: ['uniswap.org', 'app.uniswap.org'],
      opensea: ['opensea.io'],
      metamask: ['metamask.io'],
      phantom: ['phantom.app'],
      aave: ['aave.com', 'app.aave.com'],
      compound: ['compound.finance', 'app.compound.finance'],
      pancakeswap: ['pancakeswap.finance'],
      raydium: ['raydium.io'],
      jupiter: ['jup.ag'],
    };

    for (const [brand, legitimateDomains] of Object.entries(knownSites)) {
      // 如果域名包含品牌名但不是官方域名
      if (hostname.includes(brand) && !legitimateDomains.some(d => hostname.endsWith(d))) {
        return `可能是 ${brand} 的仿冒站点。官方域名: ${legitimateDomains.join(', ')}`;
      }
    }

    return null;
  }

  // ============================================
  // Blacklist Management
  // ============================================

  /**
   * 添加到黑名单
   */
  addToBlacklist(site: Omit<PhishingSite, 'addedAt'>): void {
    this.blacklist.push({
      ...site,
      addedAt: Date.now(),
    });
    this.saveToStorage();
  }

  /**
   * 从黑名单移除
   */
  removeFromBlacklist(pattern: string): void {
    this.blacklist = this.blacklist.filter(s => s.pattern !== pattern);
    this.saveToStorage();
  }

  /**
   * 获取黑名单
   */
  getBlacklist(): PhishingSite[] {
    return [...this.blacklist];
  }

  /**
   * 更新远程黑名单
   */
  async updateFromRemote(): Promise<boolean> {
    try {
      const response = await fetch(REMOTE_BLACKLIST_URL);
      if (!response.ok) {
        return false;
      }

      const data = await response.json();

      // MetaMask 格式: { blacklist: string[], fuzzylist: string[], whitelist: string[] }
      if (data.blacklist && Array.isArray(data.blacklist)) {
        const remoteSites: PhishingSite[] = data.blacklist.map((domain: string) => ({
          pattern: domain,
          type: 'domain' as const,
          severity: 'high' as const,
          description: '远程黑名单',
          addedAt: Date.now(),
        }));

        // 合并本地和远程黑名单
        const existingPatterns = new Set(this.blacklist.map(s => s.pattern));
        for (const site of remoteSites) {
          if (!existingPatterns.has(site.pattern)) {
            this.blacklist.push(site);
          }
        }

        this.lastUpdate = Date.now();
        this.saveToStorage();

        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to update phishing blacklist:', error);
      return false;
    }
  }

  /**
   * 获取上次更新时间
   */
  getLastUpdateTime(): number {
    return this.lastUpdate;
  }

  /**
   * 是否需要更新
   */
  needsUpdate(intervalHours: number = 24): boolean {
    const now = Date.now();
    const intervalMs = intervalHours * 60 * 60 * 1000;
    return now - this.lastUpdate > intervalMs;
  }
}

// ============================================
// Export Singleton
// ============================================
export const phishingDetector = PhishingDetector.getInstance();

