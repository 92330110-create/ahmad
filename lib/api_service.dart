import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  static const String baseUrl = 'http://localhost:5000/api';

  // User Management
  static Future<Map<String, dynamic>> saveUserName(String name) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/users'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({'name': name}),
      );
      
      print('Save user response: ${response.statusCode} - ${response.body}');
      
      if (response.statusCode == 200) {
        return json.decode(response.body);
      }
      return {'success': false, 'error': 'Failed to save user'};
    } catch (e) {
      print('Save user error: $e');
      return {'success': false, 'error': 'Connection error: $e'};
    }
  }

  // Parts
  static Future<List<dynamic>> getAllParts() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/parts'));
      print('Get parts response: ${response.statusCode}');
      
      if (response.statusCode == 200) {
        return json.decode(response.body);
      }
      throw Exception('Failed to load parts: ${response.statusCode}');
    } catch (e) {
      print('Get parts error: $e');
      throw Exception('Error loading parts: $e');
    }
  }

  static Future<List<dynamic>> getFeaturedParts() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/parts/featured'));
      if (response.statusCode == 200) {
        return json.decode(response.body);
      }
      return [];
    } catch (e) {
      print('Get featured parts error: $e');
      return [];
    }
  }

  static Future<List<dynamic>> getPartsByCategory(String category) async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/parts/category/$category'));
      if (response.statusCode == 200) {
        return json.decode(response.body);
      }
      return [];
    } catch (e) {
      print('Get parts by category error: $e');
      return [];
    }
  }

  static Future<Map<String, dynamic>> getPartDetails(int partId) async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/parts/$partId'));
      if (response.statusCode == 200) {
        return json.decode(response.body);
      }
      throw Exception('Failed to load part details');
    } catch (e) {
      throw Exception('Error loading part details: $e');
    }
  }

  // Cart
  static Future<List<dynamic>> getCartItems(String userName) async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/cart/$userName'));
      print('Get cart items for $userName: ${response.statusCode} - ${response.body.length} chars');
      
      if (response.statusCode == 200) {
        return json.decode(response.body);
      }
      return [];
    } catch (e) {
      print('Get cart items error: $e');
      return [];
    }
  }

  static Future<bool> addToCart(String userName, int partId, int quantity) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/cart'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({
          'userName': userName,
          'partId': partId,
          'quantity': quantity
        }),
      );
      
      print('Add to cart response: ${response.statusCode} - ${response.body}');
      return response.statusCode == 200;
    } catch (e) {
      print('Add to cart error: $e');
      return false;
    }
  }

  static Future<bool> updateCartItem(String userName, int cartId, int quantity) async {
    try {
      final response = await http.put(
        Uri.parse('$baseUrl/cart/$cartId'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({
          'userName': userName,
          'quantity': quantity
        }),
      );
      
      print('Update cart item $cartId: ${response.statusCode} - ${response.body}');
      return response.statusCode == 200;
    } catch (e) {
      print('Update cart item error: $e');
      return false;
    }
  }

  static Future<bool> removeCartItem(String userName, int cartId) async {
    try {
      final response = await http.delete(
        Uri.parse('$baseUrl/cart/$userName/$cartId'),
      );
      
      print('Remove cart item $cartId: ${response.statusCode} - ${response.body}');
      return response.statusCode == 200;
    } catch (e) {
      print('Remove cart item error: $e');
      return false;
    }
  }

  static Future<bool> clearCart(String userName) async {
    try {
      print('Clearing cart for user: $userName');
      final response = await http.delete(
        Uri.parse('$baseUrl/cart/clear/$userName'),
      );
      
      print('Clear cart response: ${response.statusCode} - ${response.body}');
      
      if (response.statusCode == 200) {
        final result = json.decode(response.body);
        return result['success'] == true;
      }
      return false;
    } catch (e) {
      print('Clear cart error: $e');
      return false;
    }
  }

  // Orders
  static Future<List<dynamic>> getUserOrders(String userName) async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/orders/$userName'));
      print('Get orders for $userName: ${response.statusCode}');
      if (response.statusCode == 200) {
        return json.decode(response.body);
      }
      return [];
    } catch (e) {
      print('Get user orders error: $e');
      return [];
    }
  }

  static Future<Map<String, dynamic>> createOrder(
    String userName, 
    String shippingAddress, 
    String paymentMethod
  ) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/orders'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({
          'userName': userName,
          'shippingAddress': shippingAddress,
          'paymentMethod': paymentMethod
        }),
      );
      
      print('Create order response: ${response.statusCode} - ${response.body}');
      
      if (response.statusCode == 200) {
        return json.decode(response.body);
      }
      throw Exception('Failed to create order: ${response.statusCode}');
    } catch (e) {
      throw Exception('Error creating order: $e');
    }
  }

  // Categories
  static Future<List<String>> getCategories() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/categories'));
      if (response.statusCode == 200) {
        return List<String>.from(json.decode(response.body));
      }
      return [];
    } catch (e) {
      print('Get categories error: $e');
      return [];
    }
  }
}