/**
 * Browser Manager
 *
 * 管理 dApp 连接、书签、历史
 */

import { AppStorage, StorageKeys } from '../storage';

import type {
  ConnectedSite,
  Bookmark,
  BrowserHistoryItem,
  SiteFamily,
} from './types';

// Composite key used to track EVM + SVM permissions for the same origin
// independently. Storage layer still uses `origin` as the user-facing key
// for backwards compatibility with already-stored sites.
function siteKey(origin: string, family: SiteFamily): string {
  return `${family}:${origin}`;
}

// ============================================
// Browser Manager Class
// ============================================
class BrowserManager {
  private static instance: BrowserManager;

  private connectedSites: Map<string, ConnectedSite> = new Map();
  private bookmarks: Bookmark[] = [];
  private history: BrowserHistoryItem[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): BrowserManager {
    if (!BrowserManager.instance) {
      BrowserManager.instance = new BrowserManager();
    }
    return BrowserManager.instance;
  }

  // ============================================
  // Initialization
  // ============================================

  private loadFromStorage(): void {
    // 加载已连接站点
    const sites = AppStorage.getObject<ConnectedSite[]>(StorageKeys.CONNECTED_SITES);
    if (sites) {
      sites.forEach(site => {
        const family: SiteFamily = site.family ?? 'evm';
        this.connectedSites.set(siteKey(site.origin, family), { ...site, family });
      });
    }

    // 加载书签
    const bookmarks = AppStorage.getObject<Bookmark[]>(StorageKeys.BOOKMARKS);
    if (bookmarks) {
      this.bookmarks = bookmarks;
    }

    // 加载历史
    const history = AppStorage.getObject<BrowserHistoryItem[]>(StorageKeys.HISTORY);
    if (history) {
      this.history = history;
    }
  }

  private saveConnectedSites(): void {
    AppStorage.setObject(StorageKeys.CONNECTED_SITES, Array.from(this.connectedSites.values()));
  }

  private saveBookmarks(): void {
    AppStorage.setObject(StorageKeys.BOOKMARKS, this.bookmarks);
  }

  private saveHistory(): void {
    AppStorage.setObject(StorageKeys.HISTORY, this.history);
  }

  // ============================================
  // Connected Sites
  // ============================================

  /**
   * 连接站点 (默认 EVM 家族，兼容旧调用方)
   */
  connectSite(
    origin: string,
    name: string,
    accounts: string[],
    chainId: string,
    iconUrl?: string,
    family: SiteFamily = 'evm'
  ): ConnectedSite {
    const site: ConnectedSite = {
      origin,
      name,
      iconUrl,
      accounts,
      chainId,
      family,
      connectedAt: Date.now(),
      lastActiveAt: Date.now(),
    };

    this.connectedSites.set(siteKey(origin, family), site);
    this.saveConnectedSites();

    return site;
  }

  /**
   * Solana 连接 — 显式带 family='svm' 的便捷别名。
   */
  connectSiteSvm(
    origin: string,
    name: string,
    publicKey: string,
    cluster: string,
    iconUrl?: string
  ): ConnectedSite {
    return this.connectSite(origin, name, [publicKey], cluster, iconUrl, 'svm');
  }

  /**
   * 断开站点连接（默认 EVM）
   */
  disconnectSite(origin: string, family: SiteFamily = 'evm'): void {
    this.connectedSites.delete(siteKey(origin, family));
    this.saveConnectedSites();
  }

  /**
   * 同时断开同一站点的 EVM 和 SVM 连接
   */
  disconnectSiteAllFamilies(origin: string): void {
    this.connectedSites.delete(siteKey(origin, 'evm'));
    this.connectedSites.delete(siteKey(origin, 'svm'));
    this.saveConnectedSites();
  }

  /**
   * 获取已连接站点
   */
  getConnectedSite(origin: string, family: SiteFamily = 'evm'): ConnectedSite | undefined {
    return this.connectedSites.get(siteKey(origin, family));
  }

  /**
   * 获取所有已连接站点
   */
  getAllConnectedSites(): ConnectedSite[] {
    return Array.from(this.connectedSites.values());
  }

  /**
   * 检查站点是否已连接（默认 EVM）
   */
  isSiteConnected(origin: string, family: SiteFamily = 'evm'): boolean {
    return this.connectedSites.has(siteKey(origin, family));
  }

  /**
   * 更新站点最后活跃时间
   */
  updateSiteActivity(origin: string, family: SiteFamily = 'evm'): void {
    const site = this.connectedSites.get(siteKey(origin, family));
    if (site) {
      site.lastActiveAt = Date.now();
      this.saveConnectedSites();
    }
  }

  /**
   * 更新站点链 ID
   */
  updateSiteChainId(origin: string, chainId: string, family: SiteFamily = 'evm'): void {
    const site = this.connectedSites.get(siteKey(origin, family));
    if (site) {
      site.chainId = chainId;
      this.saveConnectedSites();
    }
  }

  /**
   * 断开所有站点
   */
  disconnectAllSites(): void {
    this.connectedSites.clear();
    this.saveConnectedSites();
  }

  // ============================================
  // Bookmarks
  // ============================================

  /**
   * 添加书签
   */
  addBookmark(url: string, title: string, iconUrl?: string): Bookmark {
    const bookmark: Bookmark = {
      id: `bookmark-${Date.now()}`,
      url,
      title,
      iconUrl,
      createdAt: Date.now(),
    };

    this.bookmarks.unshift(bookmark);
    this.saveBookmarks();

    return bookmark;
  }

  /**
   * 删除书签
   */
  removeBookmark(id: string): void {
    this.bookmarks = this.bookmarks.filter(b => b.id !== id);
    this.saveBookmarks();
  }

  /**
   * 获取所有书签
   */
  getBookmarks(): Bookmark[] {
    return [...this.bookmarks];
  }

  /**
   * 检查 URL 是否已收藏
   */
  isBookmarked(url: string): boolean {
    return this.bookmarks.some(b => b.url === url);
  }

  /**
   * 根据 URL 获取书签
   */
  getBookmarkByUrl(url: string): Bookmark | undefined {
    return this.bookmarks.find(b => b.url === url);
  }

  // ============================================
  // History
  // ============================================

  /**
   * 添加历史记录
   */
  addHistory(url: string, title: string, iconUrl?: string): BrowserHistoryItem {
    // 检查是否已存在
    const existingIndex = this.history.findIndex(h => h.url === url);
    if (existingIndex >= 0) {
      // 更新并移到最前
      const existing = this.history.splice(existingIndex, 1)[0];
      existing.title = title;
      existing.visitedAt = Date.now();
      this.history.unshift(existing);
    } else {
      const item: BrowserHistoryItem = {
        id: `history-${Date.now()}`,
        url,
        title,
        iconUrl,
        visitedAt: Date.now(),
      };
      this.history.unshift(item);
    }

    // 限制历史记录数量
    if (this.history.length > 100) {
      this.history = this.history.slice(0, 100);
    }

    this.saveHistory();

    return this.history[0];
  }

  /**
   * 删除历史记录
   */
  removeHistory(id: string): void {
    this.history = this.history.filter(h => h.id !== id);
    this.saveHistory();
  }

  /**
   * 获取所有历史记录
   */
  getHistory(): BrowserHistoryItem[] {
    return [...this.history];
  }

  /**
   * 清除所有历史记录
   */
  clearHistory(): void {
    this.history = [];
    this.saveHistory();
  }

  /**
   * 搜索历史记录
   */
  searchHistory(query: string): BrowserHistoryItem[] {
    const lowerQuery = query.toLowerCase();
    return this.history.filter(
      h =>
        h.title.toLowerCase().includes(lowerQuery) ||
        h.url.toLowerCase().includes(lowerQuery)
    );
  }
}

// ============================================
// Export Singleton
// ============================================
export const browserManager = BrowserManager.getInstance();

