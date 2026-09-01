require("dotenv").config();

const express = require('express')
const app = express()

const { initializeDatabase } = require("./db/db.connect");
const Restaurant = require("./models/restaurants.models");

app.use(express.json())

initializeDatabase();

const newRestaurant = {
  name: "Chow Chow",
  cuisine: ["Spanish"],
  location: "123 Main Street, Anytown",
  rating: 4.0,
  reviews: [],
  website: "https://example.com",
  phoneNumber: "+1234567890",
  openHours: "Mon-Sun: 11:00 AM - 10:00 PM",
  priceRange: "$$ (11-30)",
  reservationsNeeded: true,
  isDeliveryAvailable: true,
  menuUrl: "https://example.com/menu",
  photos: ["https://example.com/photo1.jpg", "https://example.com/photo2.jpg"],
};

// const newRestaurant = {
//   name: "Somi",
//   cuisine: ["Greek"],
//   location: "11 Main Road, Gem",
//   rating: 4.3,
//   reviews: [],
//   website: "https://somi-example.com",
//   phoneNumber: "+1234997390",
//   openHours: "Tue-Sun: 11:00 AM - 10:00 PM",
//   priceRange: "$$ (11-30)",
//   reservationsNeeded: false,
//   isDeliveryAvailable: true,
//   menuUrl: "https://somi-example.com/menu",
//   photos: ["https://example.com/somi-photo1.jpg", "https://example.com/somi-photo2.jpg"],
// };

// const newRestaurant = {
//   name: "Yo China",
//   cuisine: ["Chinese", "Italian"],
//   location: "MG Road, Bangalore",
//   rating: 3.9,
//   reviews: [],
//   website: "https://yo-example.com",
//   phoneNumber: "+1288997392",
//   openHours: "Tue-Sun: 10:00 AM - 11:00 PM",
//   priceRange: "$$$ (31-60)",
//   reservationsNeeded: true,
//   isDeliveryAvailable: false,
//   menuUrl: "https://yo-example.com/menu",
//   photos: ["https://example.com/yo-photo1.jpg", "https://example.com/yo-photo2.jpg", "https://example.com/yo-photo3.jpg"]
// };

async function createRestaurant(newRestaurant){
  try{
    const restaurant = new Restaurant(newRestaurant)
    const saveRestaurant = await restaurant.save()
    console.log("New Restaurant Data: ", saveRestaurant)
  } catch(error){
    throw error
  }
}

createRestaurant(newRestaurant);

//get all restaurants data
async function readAllRestaurants(){
  try{
    const allRestaurants = await Restaurant.find()
    return allRestaurants
  } catch(error){
    console.log(error)
  }
}

app.get("/restaurants", async (req, res) => {
  try{
    const restaurants = await readAllRestaurants()
    if(restaurants.length !=0){
      res.json(restaurants)
    } else {
      res.status(404).json({error: "No restaurant found."})
    }
  } catch(error){
    res.status(500).json({error: "Failed to fetch restaurants"})
  }
})

async function readRestaurantByName(restaurantName){
  try{
    const restaurantByName = await Restaurant.find({name: restaurantName})
    return restaurantByName
  } catch(error){
    console.log(error)
  }
}

app.get("/restaurants/:restaurantName", async (req, res) => {
  try{
    const restaurants = await readRestaurantByName(req.params.restaurantName)
    if(restaurants.length != 0){
      res.json(restaurants)
    } else{
        res.status(404).json({error: "No Restaurant found"})
    }
  } catch(error){
    res.status(500).json({error: "Failed to fetch restaurants"})
  }
})

async function readReservationRestaurant(){
  try{
    const reservationOfferedRestaurants = await Restaurant.find({reservationsNeeded: true})
    console.log(reservationOfferedRestaurants)
  } catch(error){
    console.log(error)
  }
}

readReservationRestaurant()

//restaurant which offers delivery
async function restaurantsWithDelivery(){
  try{
    const restaurantWithDelivery = await Restaurant.find({isDeliveryAvailable: true})
    console.log(restaurantWithDelivery)
  } catch(error){
    console.log(error)
  }
}

restaurantsWithDelivery()

//restaurant with particular phone number
async function restaurantPhoneNumber(phoneNumber){
  try{
    const restaurantHavingPhoneNumber = await Restaurant.findOne({phoneNumber: phoneNumber })
    console.log(restaurantHavingPhoneNumber)
   return restaurantHavingPhoneNumber
  } catch(error){
    console.log(error)
  }
}

restaurantPhoneNumber("+1288997392")

app.get("/restaurants/directory/:phoneNumber", async (req, res) => {
  try{
    const restaurants = await restaurantPhoneNumber(req.params.phoneNumber)
    if(restaurants){
      res.json(restaurants)
    } else{
        res.status(404).json({error: "No Restaurant found"})
    }
  } catch(error){
    res.status(500).json({error: "Failed to fetch restaurants"})
  }
})

//Italian Cuisine Restaurants
async function italianCuisineRestaurants(){
  try{
    const restaurantsItalianCuisine = await Restaurant.find({cuisine: "Italian"})
    console.log(restaurantsItalianCuisine)
  } catch(error){
    console.log(error)
  }
}

italianCuisineRestaurants()

async function cuisineRestaurants(cuisineName){
  try{
    const restaurantsCuisine = await Restaurant.find({cuisine: cuisineName})
    return restaurantsCuisine
  } catch(error){
    console.log(error)
  }
}

app.get("/restaurants/cuisine/:cuisineName", async (req, res) => {
  try{
    const restaurants = await cuisineRestaurants(req.params.cuisineName)
    if(restaurants.length != 0){
      res.json(restaurants)
    } else{
        res.status(404).json({error: "No Restaurant found"})
    }
  } catch(error){
    res.status(500).json({error: "Failed to fetch restaurants"})
  }
})

//by location 

async function locationRestaurants(locationName) {
  try {
    const restaurantsLocation = await Restaurant.find({ location: locationName });
    return restaurantsLocation;
  } catch (error) {
    console.log(error);
    throw error; // Handle error properly by throwing it
  }
}

app.get("/restaurants/location/:restaurantLocation", async (req, res) => {
  try {
    const restaurants = await locationRestaurants(req.params.restaurantLocation); // Fix: Use restaurantLocation
    if (restaurants.length != 0) {
      res.json(restaurants);
    } else {
      res.status(404).json({ error: "No Restaurant found" });
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch restaurants" });
  }
});

app.post("/restaurants", async (req, res) => {
  try {
    const restaurant = new Restaurant(req.body);
    const savedRestaurant = await restaurant.save();

    res.status(201).json({
      message: "Restaurant added successfully",
      restaurant: savedRestaurant
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      error: "Failed to add restaurant"
    });
  }
});


async function locationRestaurants(locationName){
  try{
    const restaurantsLocation = await Restaurant.find({location: locationName})
    return restaurantsLocation
  } catch(error){
    console.log(error)
  }
}

app.get("/restaurants/location/:restaurantLocation", async (req, res) => {
  try{
    const restaurants = await locationRestaurants(req.params.restaurantLocation)
    if(restaurants.length != 0){
      res.json(restaurants)
    } else{
        res.status(404).json({error: "No Restaurant found"})
    }
  } catch(error){
    res.status(500).json({error: "Failed to fetch restaurants"})
  }
})

// find by id 
async function updateRestaurant(restaurantID, dataToUpdate){
  try{
    const updatedRestaurant = await Restaurant.findByIdAndUpdate(restaurantID, dataToUpdate, {new:true})
    console.log(updatedRestaurant)
  } catch(error){
    console.log("Error in updating restaurant", error)
  }
}

updateRestaurant('66d96cab0245a3eb2540857b', {rating: 4.1})


// update restaurant name 
async function updateRestaurantName(restaurantID, dataToUpdate){
  try{
    const restaurantNameChanged = await Restaurant.findByIdAndUpdate(restaurantID, dataToUpdate, {new: true})
    console.log(restaurantNameChanged)
  } catch(error){
    console.log("Error in updating restaurant", error)
  }
}

updateRestaurantName("66d96c23a94be68efcb2dada", {name: "Som Sarovar"})


//find restaurant by phone number and update its
async function restaurantWithDeliveryOption(phoneNumber, dataToUpdate){
  try{
    const restaurantWithDeliveryYes = await Restaurant.findOneAndUpdate({phoneNumber: phoneNumber}, dataToUpdate, {new: true})
    console.log(restaurantWithDeliveryYes)
  } catch(error){
    console.log("Error in updating restaurant", error)
  }
}

restaurantWithDeliveryOption("+1288997392", {isDeliveryAvailable: true})

const PORT = 3000
app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`)
})