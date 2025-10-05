const path = require("path");

// Use the existing dishes data
const dishes = require(path.resolve("src/data/dishes-data"));

// Use this function to assign ID's when necessary
const nextId = require("../utils/nextId");

// TODO: Implement the /dishes handlers needed to make the tests pass
// add handlers and middleware functions to create, read, update, and list dishes

function dishExists(req, res, next) {
    const { dishId } = req.params;
    const foundDish = dishes.find((dish) => dish.id === dishId);
    if (foundDish) {
        res.locals.dish = foundDish;
        return next();
    } else {
        next({
            status: 404,
            message: `Dish id not found ${dishId}`,
        });
    }
}

function read(req, res) {
    res.json({ data: res.locals.dish });
}

function list(req, res) {
    res.json({ data: dishes });
}

function nameProvided(req, res, next) {
        const { data: { name } = {} } = req.body;
        if (name) {
            return next();
        } next({
            status: 400,
            message: "A 'name' property is required.",
        });
}


function descriptionProvided(req, res, next) {
        const { data: { description } = {} } = req.body;
        if (description) {
            return next();
        } next({
            status: 400,
            message: "A 'description' property is required.",
        });
}

function priceProvided(req, res, next) {
        const { data: { price } = {} } = req.body;
        if (price && typeof price === 'number' && price > 0) {
            return next();
        } next({
            status: 400,
            message: "Valid price property is required.",
        });
}

function image_urlProvided(req,res, next) {
        const { data: { image_url } = {} } = req.body;
        if (image_url) {
            return next();
        } next({
            status: 400,
            message: "An 'image_url' property is required.",
        });
}



function create(req, res, next) {
    const { data: { name, description, price, image_url } = {} } = req.body;
    const newDish = {
        id: nextId(),
        name,
        description,
        price,
        image_url,
    };
    dishes.push(newDish);
    res.status(201).json({ data: newDish });
    }

function idMatches(req, res, next) {
    const { dishId } = req.params;
    const { data: { id } = {} } = req.body;
    if (id && id !== dishId) {
        return next({
            status: 400, 
            message: `Dish id does not match route id. Dish: ${id}, Route: ${dishId}`,
        });
    } next();
}

function update(req, res) {
    const dish = res.locals.dish;
    const { data: { name, description, price, image_url } = {} } = req.body;

    dish.name = name;
    dish.description = description;
    dish.price = price;
    dish.image_url = image_url;
    
    res.json({data: dish});
}

module.exports = {
    read: [dishExists, read],
    list,
    create: [nameProvided,
        descriptionProvided,
        priceProvided, 
        image_urlProvided, 
        create],
    update: [dishExists, 
        idMatches, 
        nameProvided, 
        descriptionProvided, 
        priceProvided,
         image_urlProvided, 
         update
        ],
}