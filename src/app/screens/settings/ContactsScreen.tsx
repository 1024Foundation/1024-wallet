/**
 * Contacts Screen
 *
 * 联系人管理页面
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Clipboard from '@react-native-clipboard/clipboard';
import {
  ArrowLeft,
  Plus,
  Search,
  User,
  Copy,
  Trash2,
  Edit2,
  X,
} from 'lucide-react-native';

import { Screen } from '@components/common';
import { Colors } from '@theme/colors';
import { BorderRadius, Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

import { AppStorage, StorageKeys } from '../../../core';

// ============================================
// Types
// ============================================
interface ContactsScreenProps {
  navigation: {
    goBack: () => void;
  };
}

interface Contact {
  id: string;
  name: string;
  address: string;
  network: 'EVM' | 'SVM';
  note?: string;
  createdAt: number;
}

// ============================================
// Component
// ============================================
export function ContactsScreen({ navigation }: ContactsScreenProps) {
  const insets = useSafeAreaInsets();

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formNetwork, setFormNetwork] = useState<'EVM' | 'SVM'>('EVM');
  const [formNote, setFormNote] = useState('');

  // Load contacts
  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = () => {
    const stored = AppStorage.getObject<Contact[]>(StorageKeys.CONTACTS);
    if (stored) {
      setContacts(stored);
    }
  };

  const saveContacts = (newContacts: Contact[]) => {
    AppStorage.setObject(StorageKeys.CONTACTS, newContacts);
    setContacts(newContacts);
  };

  // Filter contacts
  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handlers
  const handleOpenAddModal = () => {
    setEditingContact(null);
    setFormName('');
    setFormAddress('');
    setFormNetwork('EVM');
    setFormNote('');
    setShowModal(true);
  };

  const handleOpenEditModal = (contact: Contact) => {
    setEditingContact(contact);
    setFormName(contact.name);
    setFormAddress(contact.address);
    setFormNetwork(contact.network);
    setFormNote(contact.note || '');
    setShowModal(true);
  };

  const handleSaveContact = () => {
    if (!formName.trim()) {
      Alert.alert('请输入联系人名称');
      return;
    }
    if (!formAddress.trim()) {
      Alert.alert('请输入钱包地址');
      return;
    }

    // Validate address format
    const isValidEVM = /^0x[a-fA-F0-9]{40}$/.test(formAddress.trim());
    const isValidSVM = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(formAddress.trim());

    if (formNetwork === 'EVM' && !isValidEVM) {
      Alert.alert('无效的 EVM 地址', '地址应以 0x 开头，共 42 个字符');
      return;
    }
    if (formNetwork === 'SVM' && !isValidSVM) {
      Alert.alert('无效的 Solana 地址', '地址应为 32-44 个 Base58 字符');
      return;
    }

    if (editingContact) {
      // Update existing
      const updated = contacts.map(c =>
        c.id === editingContact.id
          ? {
              ...c,
              name: formName.trim(),
              address: formAddress.trim(),
              network: formNetwork,
              note: formNote.trim() || undefined,
            }
          : c
      );
      saveContacts(updated);
    } else {
      // Add new
      const newContact: Contact = {
        id: `contact-${Date.now()}`,
        name: formName.trim(),
        address: formAddress.trim(),
        network: formNetwork,
        note: formNote.trim() || undefined,
        createdAt: Date.now(),
      };
      saveContacts([...contacts, newContact]);
    }

    setShowModal(false);
  };

  const handleDeleteContact = (contact: Contact) => {
    Alert.alert(
      '删除联系人',
      `确定要删除 ${contact.name} 吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => {
            const updated = contacts.filter(c => c.id !== contact.id);
            saveContacts(updated);
          },
        },
      ]
    );
  };

  const handleCopyAddress = (address: string) => {
    Clipboard.setString(address);
    // TODO: Show toast
  };

  const formatAddress = (address: string): string => {
    if (address.length <= 16) return address;
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  // Render contact item
  const renderContact = ({ item }: { item: Contact }) => (
    <View style={styles.contactItem}>
      <View style={styles.contactIcon}>
        <User size={24} color={Colors.text.tertiary} />
      </View>
      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>{item.name}</Text>
        <Text style={styles.contactAddress}>
          {formatAddress(item.address)}
        </Text>
        <View style={styles.networkBadge}>
          <Text style={styles.networkText}>{item.network}</Text>
        </View>
      </View>
      <View style={styles.contactActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleCopyAddress(item.address)}
        >
          <Copy size={18} color={Colors.text.tertiary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleOpenEditModal(item)}
        >
          <Edit2 size={18} color={Colors.primary.main} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDeleteContact(item)}
        >
          <Trash2 size={18} color={Colors.status.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Screen edges={['left', 'right']}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <TouchableOpacity onPress={navigation.goBack} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>联系人</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleOpenAddModal}>
          <Plus size={24} color={Colors.primary.main} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={18} color={Colors.text.tertiary} />
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="搜索联系人"
          placeholderTextColor={Colors.text.tertiary}
        />
      </View>

      {/* Contact List */}
      <FlatList
        data={filteredContacts}
        renderItem={renderContact}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <User size={48} color={Colors.text.tertiary} />
            <Text style={styles.emptyText}>暂无联系人</Text>
            <Text style={styles.emptySubtext}>
              点击右上角添加常用的钱包地址
            </Text>
          </View>
        }
      />

      {/* Add/Edit Modal */}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingContact ? '编辑联系人' : '添加联系人'}
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <X size={24} color={Colors.text.primary} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              value={formName}
              onChangeText={setFormName}
              placeholder="联系人名称 *"
              placeholderTextColor={Colors.text.tertiary}
            />

            <TextInput
              style={styles.input}
              value={formAddress}
              onChangeText={setFormAddress}
              placeholder="钱包地址 *"
              placeholderTextColor={Colors.text.tertiary}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={styles.networkSelector}>
              <TouchableOpacity
                style={[
                  styles.networkOption,
                  formNetwork === 'EVM' && styles.networkOptionActive,
                ]}
                onPress={() => setFormNetwork('EVM')}
              >
                <Text
                  style={[
                    styles.networkOptionText,
                    formNetwork === 'EVM' && styles.networkOptionTextActive,
                  ]}
                >
                  EVM
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.networkOption,
                  formNetwork === 'SVM' && styles.networkOptionActive,
                ]}
                onPress={() => setFormNetwork('SVM')}
              >
                <Text
                  style={[
                    styles.networkOptionText,
                    formNetwork === 'SVM' && styles.networkOptionTextActive,
                  ]}
                >
                  Solana
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.input, styles.noteInput]}
              value={formNote}
              onChangeText={setFormNote}
              placeholder="备注（可选）"
              placeholderTextColor={Colors.text.tertiary}
              multiline
            />

            <TouchableOpacity style={styles.saveButton} onPress={handleSaveContact}>
              <Text style={styles.saveButtonText}>
                {editingContact ? '保存' : '添加'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

// ============================================
// Styles
// ============================================
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
  },
  backButton: {
    marginRight: Spacing.md,
  },
  headerTitle: {
    ...Typography.titleMedium,
    color: Colors.text.primary,
    flex: 1,
  },
  addButton: {
    padding: Spacing.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    margin: Spacing.lg,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  searchInput: {
    flex: 1,
    paddingVertical: Spacing.md,
    marginLeft: Spacing.sm,
    fontSize: 16,
    color: Colors.text.primary,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    ...Typography.body,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  contactAddress: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  networkBadge: {
    backgroundColor: Colors.primary.main + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
  networkText: {
    ...Typography.caption,
    color: Colors.primary.main,
    fontSize: 10,
  },
  contactActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: Spacing.sm,
  },
  emptyContainer: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginTop: Spacing.md,
  },
  emptySubtext: {
    ...Typography.caption,
    color: Colors.text.tertiary,
    marginTop: Spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background.primary,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    ...Typography.titleMedium,
    color: Colors.text.primary,
  },
  input: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: 16,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  noteInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  networkSelector: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  networkOption: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background.secondary,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  networkOptionActive: {
    backgroundColor: Colors.primary.main + '20',
    borderColor: Colors.primary.main,
  },
  networkOptionText: {
    ...Typography.labelMedium,
    color: Colors.text.secondary,
  },
  networkOptionTextActive: {
    color: Colors.primary.main,
  },
  saveButton: {
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  saveButtonText: {
    ...Typography.labelMedium,
    color: Colors.text.inverse,
  },
});

export default ContactsScreen;
