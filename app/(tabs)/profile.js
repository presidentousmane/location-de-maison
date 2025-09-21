import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Avatar, Button, Divider, Switch, Text, TextInput } from 'react-native-paper';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getUserData, logoutUser, updateUserProfile } from '../../services/auth';
import { auth } from '../../services/firebase';
import { deleteProfileImage, uploadProfileImage } from '../../services/storage';
import { USER_ROLES } from '../../utils/constants';

export default function ProfileScreen() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notifications, setNotifications] = useState(true);
  const router = useRouter();
  const user = auth.currentUser;

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const loadUserData = async () => {
    const result = await getUserData(user.uid);
    if (result.success) {
      setUserData(result.userData);
      setName(result.userData.name || '');
      setPhone(result.userData.phone || '');
      setNotifications(result.userData.notifications !== false);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Déconnecter', 
          style: 'destructive',
          onPress: async () => {
            await logoutUser();
            router.replace('/(auth)/login');
          }
        }
      ]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    const updates = {
      name,
      phone,
      notifications
    };

    const result = await updateUserProfile(user.uid, updates);
    if (result.success) {
      setUserData({ ...userData, ...updates });
      setEditing(false);
    }
    setSaving(false);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSaving(true);
      const uploadResult = await uploadProfileImage(user.uid, result.assets[0].uri);
      if (uploadResult.success) {
        await updateUserProfile(user.uid, { photoURL: uploadResult.url });
        setUserData({ ...userData, photoURL: uploadResult.url });
      }
      setSaving(false);
    }
  };

  const removeImage = async () => {
    setSaving(true);
    await deleteProfileImage(user.uid);
    await updateUserProfile(user.uid, { photoURL: null });
    setUserData({ ...userData, photoURL: null });
    setSaving(false);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <ScrollView 
        contentContainerStyle={styles.scrollViewContent}
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header avec photo de profil */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <TouchableOpacity onPress={pickImage} disabled={saving} style={styles.avatarTouchable}>
              <Avatar.Image 
                size={120} 
                source={
                  userData?.photoURL 
                    ? { uri: userData.photoURL } 
                    : require('../../assets/images/avatar-placeholder.png')
                } 
                style={styles.avatar}
              />
              <View style={styles.cameraIcon}>
                <Ionicons name="camera" size={20} color="white" />
              </View>
            </TouchableOpacity>
            
            {userData?.photoURL && (
              <TouchableOpacity 
                onPress={removeImage}
                disabled={saving}
                style={styles.removePhotoButton}
              >
                <Text style={styles.removePhotoText}>Supprimer</Text>
              </TouchableOpacity>
            )}
          </View>
          
          <Text variant="headlineMedium" style={styles.name}>
            {userData?.name || 'Utilisateur'}
          </Text>
          <Text variant="bodyMedium" style={styles.email}>
            {user?.email}
          </Text>
          <View style={styles.roleBadge}>
            <Text variant="bodySmall" style={styles.roleText}>
              {userData?.role === USER_ROLES.OWNER ? 'Propriétaire' : 'Locataire'}
            </Text>
          </View>
        </View>

        <Divider style={styles.divider} />

        {/* Informations personnelles */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Informations personnelles
          </Text>
          
          <View style={styles.form}>
            <TextInput
              label="Nom complet"
              value={name}
              onChangeText={setName}
              mode="outlined"
              style={styles.input}
              disabled={!editing}
              outlineColor="#e0e0e0"
              activeOutlineColor="#4ECDC4"
            />
            
            <TextInput
              label="Téléphone"
              value={phone}
              onChangeText={setPhone}
              mode="outlined"
              style={styles.input}
              keyboardType="phone-pad"
              disabled={!editing}
              outlineColor="#e0e0e0"
              activeOutlineColor="#4ECDC4"
            />
            
            <TextInput
              label="Email"
              value={user?.email || ''}
              mode="outlined"
              style={styles.input}
              disabled={true}
              outlineColor="#cca6a6ff"
            />
            
            <View style={styles.switchContainer}>
              <View style={styles.switchLabel}>
                <Ionicons name="notifications" size={20} color="#666" style={styles.switchIcon} />
                <Text variant="bodyLarge" style={styles.switchText}>Notifications</Text>
              </View>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                disabled={!editing}
                color="#4ECDC4"
                thumbColor={notifications ? '#bb1d1dff' : '#f5f5f5'}
              />
            </View>
          </View>
          
          <View style={styles.actionButtons}>
            {editing ? (
              <>
                <Button 
                  mode="outlined" 
                  onPress={() => setEditing(false)}
                  style={[styles.button, styles.cancelButton]}
                  labelStyle={styles.buttonLabel}
                >
                  Annuler
                </Button>
                <Button 
                  mode="contained" 
                  onPress={handleSave}
                  loading={saving}
                  style={[styles.button, styles.saveButton]}
                  labelStyle={styles.buttonLabel}
                >
                  Enregistrer
                </Button>
              </>
            ) : (
              <Button 
                mode="contained" 
                onPress={() => setEditing(true)}
                style={styles.editButton}
                labelStyle={styles.editButtonLabel}
                icon="pencil"
              >
                Modifier le profil
              </Button>
            )}
          </View>
        </View>

        <Divider style={styles.divider} />

        {/* Paramètres */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Paramètres
          </Text>
          
          <View style={styles.menuList}>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => router.push('/(auth)/forgot-password')}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(78, 205, 196, 0.2)' }]}>
                  <Ionicons name="lock-closed" size={20} color="#4ECDC4" />
                </View>
                <Text style={styles.menuItemText}>Changer le mot de passe</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => Alert.alert('Politique de confidentialité', 'Contenu à venir...')}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(255, 193, 7, 0.2)' }]}>
                  <Ionicons name="shield-checkmark" size={20} color="#FFC107" />
                </View>
                <Text style={styles.menuItemText}>Politique de confidentialité</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => Alert.alert('Conditions d\'utilisation', 'Contenu à venir...')}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(33, 150, 243, 0.2)' }]}>
                  <Ionicons name="document-text" size={20} color="#2196F3" />
                </View>
                <Text style={styles.menuItemText}>Conditions d'utilisation</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.logoutContainer}>
          <Button 
            mode="outlined" 
            onPress={handleLogout}
            style={styles.logoutButton}
            labelStyle={styles.logoutButtonLabel}
            icon="logout"
          >
            Se déconnecter
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    // Styles pour le ScrollView lui-même
  },
  scrollViewContent: {
    flexGrow: 1, // ← Correction ici
  },
  header: {
    alignItems: 'center',
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 10,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  avatarTouchable: {
    position: 'relative',
    marginBottom: 10,
  },
  avatar: {
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: '#4ECDC4',
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  removePhotoButton: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 15,
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
  },
  removePhotoText: {
    color: '#DC3545',
    fontSize: 12,
    fontWeight: '500',
  },
  name: {
    fontWeight: 'bold',
    marginTop: 5,
    color: '#2c3e50',
  },
  email: {
    color: '#7f8c8d',
    marginTop: 5,
  },
  roleBadge: {
    backgroundColor: 'rgba(78, 205, 196, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 15,
    marginTop: 8,
  },
  roleText: {
    color: '#4ECDC4',
    fontWeight: '600',
  },
  divider: {
    marginVertical: 10,
    backgroundColor: '#e0e0e0',
  },
  section: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#2c3e50',
  },
  form: {
    marginBottom: 20,
  },
  input: {
    marginBottom: 15,
    backgroundColor: '#4ECDC4',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingVertical: 8,
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  switchIcon: {
    marginRight: 10,
  },
  switchText: {
    color: '#2c3e50',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  button: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 5,
  },
  cancelButton: {
    borderColor: '#95a5a6',
  },
  saveButton: {
    backgroundColor: '#4ECDC4',
  },
  buttonLabel: {
    fontWeight: '600',
    fontSize: 14,
  },
  editButton: {
    borderRadius: 10,
    backgroundColor: '#4ECDC4',
    paddingVertical: 5,
  },
  editButtonLabel: {
    fontWeight: '600',
  },
  menuList: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  menuItemText: {
    fontSize: 16,
    color: '#2c3e50',
  },
  logoutContainer: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: '#fff',
    marginTop: 5,
  },
  logoutButton: {
    borderColor: '#DC3545',
    borderRadius: 10,
    paddingVertical: 5,
  },
  logoutButtonLabel: {
    color: '#DC3545',
    fontWeight: '600',
  },
});