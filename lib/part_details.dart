import 'package:flutter/material.dart';
import 'api_service.dart';

class PartDetailsPage extends StatefulWidget {
  final Map<String, dynamic> part;
  final String userName;

  const PartDetailsPage({
    super.key,
    required this.part,
    required this.userName,
  });

  @override
  State<PartDetailsPage> createState() => _PartDetailsPageState();
}

class _PartDetailsPageState extends State<PartDetailsPage> {
  int quantity = 1;

  // Helper function to safely get price as double
  double _getPrice(dynamic price) {
    if (price == null) return 0.0;
    if (price is double) return price;
    if (price is int) return price.toDouble();
    if (price is String) {
      try {
        return double.tryParse(price) ?? 0.0;
      } catch (e) {
        return 0.0;
      }
    }
    return 0.0;
  }

  Future<void> _addToCart() async {
    try {
      final success = await ApiService.addToCart(
        widget.userName, 
        widget.part['id'], 
        quantity
      );
      if (success) {
        _showMessage('Added to cart successfully');
      } else {
        _showMessage('Failed to add to cart');
      }
    } catch (e) {
      _showMessage('Error: $e');
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.green,
      ),
    );
  }

  Widget _buildSection({
    required String title,
    required String content,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: Color(0xFF166088),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            content,
            style: const TextStyle(
              fontSize: 16,
              color: Colors.black87,
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final price = _getPrice(widget.part['price']);
    
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.part['name'] ?? 'Part Details'),
        backgroundColor: const Color(0xFF166088),
      ),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              height: 250,
              width: double.infinity,
              child: Image.network(
                widget.part['image_url'] ?? '',
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) {
                  return Container(
                    color: Colors.grey[200],
                    child: Icon(
                      Icons.inventory_2,
                      color: Colors.grey,
                      size: 100,
                    ),
                  );
                },
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          widget.part['name'] ?? 'Unknown Part',
                          style: const TextStyle(
                            fontSize: 28,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      Text(
                        '\$${price.toStringAsFixed(2)}', // FIXED
                        style: const TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                          color: Colors.green,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  
                  // Part Type, Brand, and Stock Status
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                          color: Color(0xFF166088).withOpacity(0.1),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(
                          widget.part['part_type'] ?? 'Unknown',
                          style: const TextStyle(
                            color: Color(0xFF166088),
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      SizedBox(width: 10),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                          color: Colors.green.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(
                          widget.part['brand'] ?? 'Unknown',
                          style: const TextStyle(
                            color: Colors.green,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      SizedBox(width: 10),
                      Icon(
                        (widget.part['stock'] ?? 0) > 0 ? Icons.check_circle : Icons.cancel,
                        color: (widget.part['stock'] ?? 0) > 0 ? Colors.green : Colors.red,
                      ),
                      SizedBox(width: 5),
                      Text(
                        (widget.part['stock'] ?? 0) > 0 
                            ? 'In Stock' 
                            : 'Out of Stock',
                        style: TextStyle(
                          color: (widget.part['stock'] ?? 0) > 0 ? Colors.green : Colors.red,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),
                  
                  _buildSection(
                    title: 'Description',
                    content: widget.part['description'] ?? 'No description available',
                  ),
                  
                  if (widget.part['compatible_cars'] != null)
                    _buildSection(
                      title: 'Compatible Vehicles',
                      content: widget.part['compatible_cars'],
                    ),
                  
                  if (widget.part['weight_kg'] != null)
                    _buildSection(
                      title: 'Weight',
                      content: '${widget.part['weight_kg']} kg',
                    ),
                  
                  if (widget.part['dimensions'] != null)
                    _buildSection(
                      title: 'Dimensions',
                      content: widget.part['dimensions'],
                    ),
                  
                  // Quantity Selector and Add to Cart
                  if ((widget.part['stock'] ?? 0) > 0)
                    Column(
                      children: [
                        const SizedBox(height: 20),
                        const Text(
                          'Quantity',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                            color: Color(0xFF166088),
                          ),
                        ),
                        const SizedBox(height: 10),
                        Row(
                          children: [
                            IconButton(
                              onPressed: quantity > 1 ? () {
                                setState(() {
                                  quantity--;
                                });
                              } : null,
                              icon: const Icon(Icons.remove),
                            ),
                            Container(
                              width: 60,
                              padding: const EdgeInsets.symmetric(vertical: 8),
                              decoration: BoxDecoration(
                                border: Border.all(color: Colors.grey),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                '$quantity',
                                textAlign: TextAlign.center,
                                style: const TextStyle(fontSize: 18),
                              ),
                            ),
                            IconButton(
                              onPressed: quantity < (widget.part['stock'] ?? 1) ? () {
                                setState(() {
                                  quantity++;
                                });
                              } : null,
                              icon: const Icon(Icons.add),
                            ),
                            const Spacer(),
                            ElevatedButton.icon(
                              onPressed: _addToCart,
                              icon: const Icon(Icons.shopping_cart),
                              label: Text(
                                'Add to Cart (\$${(price * quantity).toStringAsFixed(2)})', // FIXED
                                style: const TextStyle(fontSize: 16),
                              ),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Color(0xFF166088),
                                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}