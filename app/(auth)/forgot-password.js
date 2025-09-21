import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import { resetPassword } from '../../services/auth';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();

  const handleResetPassword = async () => {
    if (!email) {
      setError('Veuillez entrer votre adresse email');
      return;
    }

    // Validation basique de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Veuillez entrer une adresse email valide');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    const result = await resetPassword(email);
    
    if (result.success) {
      setSuccess('Un email de réinitialisation a été envoyé');
      setEmail(''); // Vider le champ après succès
    } else {
      setError(result.error || 'Une erreur est survenue lors de l\'envoi');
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
            onPress={() => router.push('/(auth)/login')}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#4ECDC4" />
          </TouchableOpacity>
          
          <View style={styles.illustration}>
            <Ionicons name="lock-open" size={60} color="#4ECDC4" />
          </View>
          
          <Text variant="headlineMedium" style={styles.title}>
            Réinitialisation
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Entrez votre email pour recevoir un lien de réinitialisation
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
          
          {success ? (
            <View style={styles.successContainer}>
              <Ionicons name="checkmark-circle" size={20} color="#28A745" />
              <Text style={styles.successText}>{success}</Text>
            </View>
          ) : null}
          
          <TextInput
            label="Adresse email"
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
            disabled={loading}
            returnKeyType="send"
            onSubmitEditing={handleResetPassword}
          />
          
          <Button 
            mode="contained" 
            onPress={handleResetPassword} 
            loading={loading}
            style={styles.button}
            labelStyle={styles.buttonLabel}
            icon="send"
            disabled={loading || !!success}
          >
            Envoyer le lien
          </Button>

          {/* Instructions */}
          <View style={styles.instructions}>
            <Text style={styles.instructionsTitle}>💡 Comment ça marche ?</Text>
            <View style={styles.instructionStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepText}>1</Text>
              </View>
              <Text style={styles.instructionText}>
                Entrez votre adresse email ci-dessus
              </Text>
            </View>
            <View style={styles.instructionStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepText}>2</Text>
              </View>
              <Text style={styles.instructionText}>
                Cliquez sur le lien reçu par email
              </Text>
            </View>
            <View style={styles.instructionStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepText}>3</Text>
              </View>
              <Text style={styles.instructionText}>
                Créez votre nouveau mot de passe
              </Text>
            </View>
          </View>
        </View>

        {/* Lien de retour */}
        <View style={styles.footer}>
          <TouchableOpacity 
            onPress={() => router.push('/(auth)/login')}
            style={styles.backToLogin}
          >
            <Ionicons name="arrow-back" size={16} color="#4ECDC4" />
            <Text style={styles.backToLoginText}>Retour à la connexion</Text>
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
    lineHeight: 20,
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
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(40, 167, 69, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    gap: 8,
  },
  successText: {
    color: '#28A745',
    flex: 1,
  },
  input: {
    marginBottom: 24,
    backgroundColor: '#fff',
  },
  button: {
    borderRadius: 12,
    backgroundColor: '#4ECDC4',
    paddingVertical: 6,
    marginBottom: 30,
  },
  buttonLabel: {
    fontWeight: '600',
    fontSize: 16,
  },
  instructions: {
    backgroundColor: 'rgba(78, 205, 196, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(78, 205, 196, 0.2)',
  },
  instructionsTitle: {
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4ECDC4',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  stepText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  instructionText: {
    color: '#2c3e50',
    flex: 1,
    fontSize: 14,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 20,
  },
  backToLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  backToLoginText: {
    color: '#4ECDC4',
    fontWeight: '500',
  },
});