import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  Platform,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import * as ImagePicker from 'react-native-image-picker';
import { addProject } from '../../services/mongodb';

type CreateProjectScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CreateProject'>;

const CreateProjectScreen = () => {
  const navigation = useNavigation<CreateProjectScreenNavigationProp>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleImagePick = () => {
    ImagePicker.launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
    }, (response) => {
      if (response.didCancel) {
        return;
      }
      if (response.errorCode) {
        Alert.alert('Error', response.errorMessage);
        return;
      }
      if (response.assets && response.assets[0].uri) {
        setImageUri(response.assets[0].uri);
      }
    });
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !imageUri) {
      Alert.alert('Error', 'Please fill in all fields and select an image');
      return;
    }

    setLoading(true);
    try {
      console.log('Creating project with data:', {
        title: title.trim(),
        description: description.trim(),
        imageUri
      });

      const projectData = {
        title,
        description,
        content: description,
        imageUrl: imageUri,
        technology: '',
        status: 'active',
        images: [],
        likes: 0,
        comments: []
      };
      
      console.log('Gönderilen veri:', projectData);
      const response = await addProject(projectData);
      console.log('Proje oluşturuldu:', response);
      Alert.alert('Başarılı', 'Proje başarıyla oluşturuldu!');
    } catch (error) {
      console.error('Proje oluşturma hatası:', error);
      Alert.alert('Hata', error instanceof Error ? error.message : 'Proje oluşturulurken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Icon name="arrow-left" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Yeni Proje</Text>
            <View style={styles.placeholder} />
          </View>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.formContainer}>
            <TouchableOpacity 
              style={styles.imagePickerButton} 
              onPress={handleImagePick}
            >
              {imageUri ? (
                <Image 
                  source={{ uri: imageUri }} 
                  style={styles.selectedImage}
                />
              ) : (
                <>
                  <View style={styles.imagePlaceholder}>
                    <Text style={styles.imagePlaceholderText}>Select Image</Text>
                  </View>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.inputContainer}>
              <Icon name="format-title" size={24} color="#1a73e8" />
              <TextInput
                style={styles.input}
                placeholder="Proje Başlığı"
                value={title}
                onChangeText={setTitle}
                placeholderTextColor="#666"
                maxLength={100}
                editable={!loading}
              />
            </View>

            <View style={styles.descriptionContainer}>
              <Icon name="text" size={24} color="#1a73e8" />
              <TextInput
                style={[styles.descriptionInput, { height: 150 }]}
                placeholder="Proje Açıklaması"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                placeholderTextColor="#666"
                textAlignVertical="top"
                maxLength={1000}
                editable={!loading}
              />
            </View>
          </View>
        </ScrollView>
        <View style={{ position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' }}>
          <TouchableOpacity
            style={styles.createButton}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.createButtonText}>Oluştur</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#1a73e8',
    paddingTop: 15,
    paddingBottom: 15,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  placeholder: {
    width: 34,
  },
  content: {
    flex: 1,
  },
  formContainer: {
    padding: 20,
  },
  imagePickerButton: {
    width: '100%',
    height: 200,
    backgroundColor: '#fff',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#1a73e8',
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  selectedImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    color: '#666',
    fontSize: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  descriptionContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  descriptionInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
    height: 100,
  },
  createButton: {
    backgroundColor: '#1a73e8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    shadowColor: '#1a73e8',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  createButtonDisabled: {
    backgroundColor: '#ccc',
    shadowColor: '#999',
  },
  createButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});

export default CreateProjectScreen; 