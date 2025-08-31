import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const HomeScreen = () => {
  const navigation = useNavigation();

  const modules = [
    {
      title: 'Транспорт',
      description: 'QR-квитки та паркування',
      icon: 'bus',
      color: '#10B981',
      screen: 'Transport',
    },
    {
      title: 'Комунальні',
      description: 'Оплата послуг',
      icon: 'card',
      color: '#F97316',
      screen: 'Utilities',
    },
    {
      title: 'Карта',
      description: 'Укриття та ЦНАПи',
      icon: 'map',
      color: '#EF4444',
      screen: 'Map',
    },
    {
      title: 'Петиції',
      description: 'Громадські ініціативи',
      icon: 'document-text',
      color: '#8B5CF6',
      screen: 'Petitions',
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Вітаємо в МАРС</Text>
        <Text style={styles.subtitle}>
          Модульна платформа для управління міськими ресурсами
        </Text>
      </View>

      <View style={styles.modulesGrid}>
        {modules.map((module, index) => (
          <TouchableOpacity
            key={module.screen}
            style={[styles.moduleCard, { backgroundColor: module.color + '15' }]}
            onPress={() => navigation.navigate(module.screen as never)}
            activeOpacity={0.8}
          >
            <View style={[styles.iconContainer, { backgroundColor: module.color }]}>
              <Ionicons name={module.icon as any} size={28} color="white" />
            </View>
            <Text style={styles.moduleTitle}>{module.title}</Text>
            <Text style={styles.moduleDescription}>{module.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Статистика платформи</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>12,847</Text>
            <Text style={styles.statLabel}>Активні користувачі</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>3,421</Text>
            <Text style={styles.statLabel}>Квитки сьогодні</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  moduleCard: {
    width: (width - 48) / 2,
    padding: 20,
    marginBottom: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  moduleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  moduleDescription: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 16,
  },
  statsContainer: {
    margin: 16,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3B82F6',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
});

export default HomeScreen;