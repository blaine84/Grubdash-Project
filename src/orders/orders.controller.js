const path = require("path");

// Use the existing order data
const orders = require(path.resolve("src/data/orders-data"));

// Use this function to assigh ID's when necessary
const nextId = require("../utils/nextId");

// TODO: Implement the /orders handlers needed to make the tests pass

function orderExists(req, res, next) {
    const { orderId } = req.params;
    const foundOrder = orders.find((order) => order.id === orderId);
    if (foundOrder) {
        res.locals.order = foundOrder;
        return next();
    } else {
        next({
            status: 404,
            message: `Order id not found ${orderId}`,
        });
    }
}

function read(req, res) {
    res.json({ data: res.locals.order });
}

function list(req, res) {
    res.json({ data: orders });
}

function deliverToProvided(req, res, next) {
    const { data: { deliverTo } = {} } = req.body;
    if (deliverTo) {
        return next();
    } 
    next({
        status: 400,
        message: "A 'deliverTo' property is required.",
    });
}

function mobileNumberProvided(req, res, next) {
    const { data: { mobileNumber } = {} } = req.body;
    if (mobileNumber) {
        return next();
    };
    next({
        status: 400,
        message: "A 'mobileNumber' property is required.",
    });
}

function dishesProvided(req, res, next) {
    const { data: { dishes } = {} } = req.body;
    if (!dishes || !Array.isArray(dishes) || dishes.length === 0) {
        return next({
            status: 400,
            message: "Order must include at least one dish",
        });
    }
    
    for (let i = 0; i < dishes.length; i++) {
        const dish = dishes[i];
        if (!dish.quantity || !Number.isInteger(dish.quantity) || dish.quantity <= 0) {
            return next({
                status: 400,
                message: `Dish ${i} must have a quantity that is an integer greater than 0`,
            });
        }
    }
    next();
}

function createOrder(req, res) {
    const { data: { deliverTo, mobileNumber, status, dishes } = {} } = req.body;
    const newOrder = {
        id: nextId(),
        deliverTo,
        mobileNumber,
        status,
        dishes,
    };
    orders.push(newOrder);
    res.status(201).json({ data: newOrder });
}

function idMatches(req, res, next) {
    const { orderId } = req.params;
    const { data: { id } = {} } = req.body;
    if (id && id !== orderId) {
        return next({
            status: 400, 
            message: `Order id does not match route id. Order: ${id}, Route: ${orderId}`,
        });
    } next();
}

function statusExists(req, res, next) {
    const { data: { status } = {} } = req.body;
    if (!status || status === "invalid") {
        return next({
            status: 400,
            message: "A valid 'status' property is required.",
        });
    } else next();
}

function updateOrder(req, res) {
    const order = res.locals.order;
    const { data: { deliverTo, mobileNumber, status, dishes } = {} } = req.body;

    order.deliverTo = deliverTo;
    order.mobileNumber = mobileNumber;
    order.status = status;
    order.dishes = dishes;

    res.json({ data: order });
}

function statusIsPending(req, res, next) {
    const order = res.locals.order;
    if (order.status === "pending") {
        return next();
    } else {
        next({
            status: 400,
            message: "An order cannot be deleted unless it is pending",
        });
    }
}

function destroy(req, res, next) {
    const order = res.locals.order;
    if (order) {
        const index = orders.findIndex((o) => o.id === order.id);
        orders.splice(index, 1);
        res.sendStatus(204);
    } else {
        next({
            status: 404,
            message: `Order id not found ${orderId}`,
        });
    }
}

module.exports = {
    read: [
        orderExists, 
        read],
    list,
    create: [
        deliverToProvided, 
        mobileNumberProvided, 
        dishesProvided, 
        createOrder],
    update: [
        orderExists,
        idMatches, 
        // orderIdExists,
        deliverToProvided, 
        mobileNumberProvided, 
        dishesProvided, 
        statusExists,
        updateOrder],
    destroy: [
        orderExists,
        statusIsPending,
        destroy
        ],
}