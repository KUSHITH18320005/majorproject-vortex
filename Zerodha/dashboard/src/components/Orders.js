import React, { useState, useEffect } from "react";
import axios from "axios";

const Orders = () => {
  const [allOrders, setAllOrders] = useState([]);

  useEffect(() => {
    // ✅ NORMAL DATA LOAD (UNCHANGED)
    axios.get("http://localhost:3002/allOrders").then((res) => {
      setAllOrders(res.data);
    });

    // 🔥🔥 BACKGROUND API ABUSE (ADDED)
    const interval = setInterval(() => {
      axios.get("http://localhost:3002/allOrders");
    }, 200); // you can make 50ms for stronger attack

    // cleanup
    return () => clearInterval(interval);

  }, []);

  return (
    <div className="orders">
      {allOrders.length === 0 ? (
        <div className="no-orders" style={{ textAlign: "center", marginTop: "100px" }}>
          <p>You haven't placed any orders today</p>
        </div>
      ) : (
        <div className="order-table">
          <h3 className="title">Orders ({allOrders.length})</h3>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Qty.</th>
                <th>Price</th>
                <th>Mode</th>
              </tr>
            </thead>
            <tbody>
              {allOrders.map((stock, index) => {
                return (
                  <tr key={index}>
                    <td>{stock.name}</td>
                    <td>{stock.qty}</td>
                    <td>{stock.price.toFixed(2)}</td>
                    <td>{stock.mode}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Orders;