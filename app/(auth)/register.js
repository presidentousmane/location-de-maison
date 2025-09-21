import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, RadioButton, Text, TextInput } from 'react-native-paper';
import { registerUser } from '../../services/auth';
import { USER_ROLES } from '../../utils/constants';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState(USER_ROLES.TENANT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setLoading(true);
    setError('');

    const result = await registerUser(email, password, { name, role });
    
    if (result.success) {
      // La redirection est gérée automatiquement par onAuthStateChanged dans _layout.js
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* En-tête avec illustration */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => router.push('/welcome')}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#4ECDC4" />
          </TouchableOpacity>
          
          <View style={styles.illustration}>
            <Ionicons name="person-add" size={60} color="#4ECDC4" />
          </View>
          
          <Text variant="headlineMedium" style={styles.title}>
            Rejoignez-nous !
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Créez votre compte en quelques secondes
          </Text>
        </View>

        {/* Formulaire d'inscription */}
        <View style={styles.form}>
          {error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color="#DC3545" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
          
          <TextInput
            label="Nom complet"
            value={name}
            onChangeText={setName}
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="account" color="#666" />}
            outlineColor="#e0e0e0"
            activeOutlineColor="#4ECDC4"
            autoCapitalize="words"
          />
          
          <TextInput
            label="Adresse email"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="email" color="#666" />}
            outlineColor="#e0e0e0"
            activeOutlineColor="#4ECDC4"
            autoCapitalize="none"
            keyboardType="email-address"
            textContentType="emailAddress"
          />
          
          <TextInput
            label="Mot de passe"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            style={styles.input}
            secureTextEntry={!showPassword}
            left={<TextInput.Icon icon="lock" color="#666" />}
            right={
              <TextInput.Icon 
                icon={showPassword ? "eye-off" : "eye"} 
                onPress={() => setShowPassword(!showPassword)}
                color="#666"
              />
            }
            outlineColor="#e0e0e0"
            activeOutlineColor="#4ECDC4"
            textContentType="newPassword"
          />
          
          <TextInput
            label="Confirmer le mot de passe"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            mode="outlined"
            style={styles.input}
            secureTextEntry={!showConfirmPassword}
            left={<TextInput.Icon icon="lock-check" color="#666" />}
            right={
              <TextInput.Icon 
                icon={showConfirmPassword ? "eye-off" : "eye"} 
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                color="#666"
              />
            }
            outlineColor="#e0e0e0"
            activeOutlineColor="#4ECDC4"
            textContentType="newPassword"
          />

          {/* Sélection du rôle */}
          <View style={styles.roleSection}>
            <Text variant="bodyLarge" style={styles.roleTitle}>
              Je souhaite :
            </Text>
            <View style={styles.roleOptions}>
              <TouchableOpacity 
                style={[
                  styles.roleCard,
                  role === USER_ROLES.TENANT && styles.roleCardSelected
                ]}
                onPress={() => setRole(USER_ROLES.TENANT)}
              >
                <View style={styles.roleContent}>
                  <View style={[
                    styles.roleIconContainer,
                    { backgroundColor: role === USER_ROLES.TENANT ? 'rgba(78, 205, 196, 0.2)' : 'rgba(0, 0, 0, 0.05)' }
                  ]}>
                    <Ionicons 
                      name="search" 
                      size={24} 
                      color={role === USER_ROLES.TENANT ? '#4ECDC4' : '#666'} 
                    />
                  </View>
                  <Text style={[
                    styles.roleText,
                    role === USER_ROLES.TENANT && styles.roleTextSelected
                  ]}>
                    Trouver un logement
                  </Text>
                  <Text style={styles.roleDescription}>
                    Je cherche à louer une propriété
                  </Text>
                </View>
                <RadioButton
                  value={USER_ROLES.TENANT}
                  status={role === USER_ROLES.TENANT ? 'checked' : 'unchecked'}
                  color="#4ECDC4"
                />
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.roleCard,
                  role === USER_ROLES.OWNER && styles.roleCardSelected
                ]}
                onPress={() => setRole(USER_ROLES.OWNER)}
              >
                <View style={styles.roleContent}>
                  <View style={[
                    styles.roleIconContainer,
                    { backgroundColor: role === USER_ROLES.OWNER ? 'rgba(78, 205, 196, 0.2)' : 'rgba(0, 0, 0, 0.05)' }
                  ]}>
                    <Ionicons 
                      name="home" 
                      size={24} 
                      color={role === USER_ROLES.OWNER ? '#4ECDC4' : '#666'} 
                    />
                  </View>
                  <Text style={[
                    styles.roleText,
                    role === USER_ROLES.OWNER && styles.roleTextSelected
                  ]}>
                    Louer ma propriété
                  </Text>
                  <Text style={styles.roleDescription}>
                    Je souhaite mettre en location
                  </Text>
                </View>
                <RadioButton
                  value={USER_ROLES.OWNER}
                  status={role === USER_ROLES.OWNER ? 'checked' : 'unchecked'}
                  color="#4ECDC4"
                />
              </TouchableOpacity>
            </View>
          </View>
          
          <Button 
            mode="contained" 
            onPress={handleRegister} 
            loading={loading}
            style={styles.registerButton}
            labelStyle={styles.registerButtonLabel}
            icon="account-plus"
            disabled={loading}
          >
            Créer mon compte
          </Button>

          {/* Conditions */}
          <Text style={styles.termsText}>
            En créant un compte, vous acceptez nos{' '}
            <Text style={styles.termsLink}>Conditions d'utilisation</Text>{' '}
            et notre{' '}
            <Text style={styles.termsLink}>Politique de confidentialité</Text>
          </Text>
        </View>

        {/* Lien de connexion */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Vous avez déjà un compte ? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.loginLink}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? -20 : -10,
    left: 0,
    zIndex: 1,
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    padding: 8,
    borderRadius: 20,
  },
  illustration: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: '#7f8c8d',
    textAlign: 'center',
  },
  form: {
    marginBottom: 30,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    gap: 8,
  },
  errorText: {
    color: '#DC3545',
    flex: 1,
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  roleSection: {
    marginBottom: 24,
  },
  roleTitle: {
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 16,
  },
  roleOptions: {
    gap: 12,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  roleCardSelected: {
    borderColor: '#4ECDC4',
    backgroundColor: 'rgba(78, 205, 196, 0.05)',
  },
  roleContent: {
    flex: 1,
    marginRight: 12,
  },
  roleIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  roleText: {
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 4,
  },
  roleTextSelected: {
    color: '#4ECDC4',
  },
  roleDescription: {
    color: '#7f8c8d',
    fontSize: 12,
  },
  registerButton: {
    borderRadius: 12,
    backgroundColor: '#4ECDC4',
    paddingVertical: 6,
    marginBottom: 16,
  },
  registerButtonLabel: {
    fontWeight: '600',
    fontSize: 16,
  },
  termsText: {
    color: '#7f8c8d',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
  },
  termsLink: {
    color: '#4ECDC4',
    fontWeight: '500',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  loginText: {
    color: '#7f8c8d',
  },
  loginLink: {
    color: '#4ECDC4',
    fontWeight: '600',
  },
});