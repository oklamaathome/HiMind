import express from "express";
import Service from "../models/Service.js";

const router = express.Router();

/* =========================
   CREATE SERVICE
========================= */

router.post("/", async (req, res) => {

  try {

    const {
      fullName,
      speciality,
      serviceName,
      description,
      price,
    } = req.body;

    /* VALIDATION */

    if (
      !fullName ||
      !speciality ||
      !serviceName ||
      !description ||
      !price
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please fill all required fields 🌿",
      });
    }

    /* CREATE SERVICE */

    const service =
      await Service.create({
        fullName,
        speciality,
        serviceName,
        description,
        price,
      });

    res.status(201).json({
      success: true,
      message:
        "Service created successfully 🌸",
      service,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message:
        "Server error while creating service",
    });

  }

});

/* =========================
   GET ALL SERVICES
========================= */

router.get("/", async (req, res) => {

  try {

    const services =
      await Service.find().sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      services,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message:
        "Failed to fetch services",
    });

  }

});

/* =========================
   DELETE SERVICE
========================= */

router.delete("/:id", async (req, res) => {

  try {

    await Service.findByIdAndDelete(
      req.params.id
    );

    res.status(200).json({
      success: true,
      message:
        "Service deleted successfully",
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message:
        "Failed to delete service",
    });

  }

});

export default router;