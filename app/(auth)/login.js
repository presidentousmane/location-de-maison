import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import { loginUser } from '../../services/auth';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
  if (!email || !password) {
    setError('Veuillez remplir tous les champs');
    return;
  }

  setLoading(true);
  setError('');

  const result = await loginUser(email, password);
  
  if (result.success) {
    // Redirection manuelle vers les onglets après connexion réussie
    router.replace('/(tabs)');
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
            <Ionicons name="key" size={60} color="#4ECDC4" />
          </View>
          
          <Text variant="headlineMedium" style={styles.title}>
            Content de vous revoir !
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Connectez-vous à votre compte
          </Text>
        </View>

        {/* Formulaire */}
        <View style={styles.form}>
          {error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color="#DC3545" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
          
          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
            left={<TextInput.Icon icon="email" color="#666" />}
            outlineColor="#e0e0e0"
            activeOutlineColor="#4ECDC4"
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
            textContentType="password"
          />
          
          <TouchableOpacity 
            onPress={() => router.push('/(auth)/forgot-password')}
            style={styles.forgotPassword}
          >
            <Text style={styles.forgotPasswordText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>
          
          <Button 
            mode="contained" 
            onPress={handleLogin} 
            loading={loading}
            style={styles.loginButton}
            labelStyle={styles.loginButtonLabel}
            icon="login"
            disabled={loading}
          >
            Se connecter
          </Button>

          {/* Séparateur */}
          <View style={styles.separator}>
            <View style={styles.separatorLine} />
            <Text style={styles.separatorText}>ou</Text>
            <View style={styles.separatorLine} />
          </View>

          {/* Boutons sociaux */}
          <View style={styles.socialButtons}>
            <Button 
              mode="outlined" 
              style={styles.socialButton}
              labelStyle={styles.socialButtonLabel}
              icon={() => <Ionicons name="logo-google" size={20} color="#DB4437" />}
              onPress={() => {}}
            >
              Google
            </Button>
            
            <Button 
              mode="outlined" 
              style={styles.socialButton}
              labelStyle={styles.socialButtonLabel}
              icon={() => <Ionicons name="logo-apple" size={20} color="#000" />}
              onPress={() => {}}
            >
              Apple
            </Button>
          </View>
        </View>

        {/* Lien d'inscription */}
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>Vous n'avez pas de compte ? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.registerLink}>S'inscrire</Text>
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
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    color: '#4ECDC4',
    fontWeight: '500',
  },
  loginButton: {
    borderRadius: 12,
    backgroundColor: '#4ECDC4',
    paddingVertical: 6,
    marginBottom: 24,
  },
  loginButtonLabel: {
    fontWeight: '600',
    fontSize: 16,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  separatorText: {
    color: '#7f8c8d',
    marginHorizontal: 12,
    fontWeight: '500',
  },
  socialButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 30,
  },
  socialButton: {
    flex: 1,
    borderRadius: 12,
    borderColor: '#e0e0e0',
    backgroundColor: '#fff',
    paddingVertical: 6,
  },
  socialButtonLabel: {
    color: '#2c3e50',
    fontWeight: '500',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  registerText: {
    color: '#7f8c8d',
  },
  registerLink: {
    color: '#4ECDC4',
    fontWeight: '600',
  },
});