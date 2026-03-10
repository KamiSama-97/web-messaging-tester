import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

// Define path
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Define express options and cors
var app = express();
var corsOptions = {
	origin: "*",
	optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
// app.options("*", cors());

// GET Genesys chat
app.get("/", (req, res) => {
	const htmlPath = path.join(__dirname, "genesys-webmessaging-headless.html");
	const deploymentId = process.env.GENESYS_DEPLOYMENT_ID || "";
	const html = fs
		.readFileSync(htmlPath, "utf8")
		.replace("__GENESYS_DEPLOYMENT_ID__", deploymentId);
	res.type("html").send(html);
});

// GET auth customer
app.get("/password-positions", function (req, res, next) {
	let data;
	let url =
		"https://ods-api-auth-mc.qa.ok-cloud.net/authentication/users/password-positions";
	// let username = "iQMUbirma.fox@test.ok-cloud.net";
	axios
		.post(url, {
			documentType: process.env.CUST_DOCUMENTTYPE,
			username: process.env.CUST_USERNAME,
		})
		.then((response) => {
			//   console.log(response["data"]);
			url = "https://ods-api-auth-mc.qa.ok-cloud.net/authentication/login";
			let positions = response["data"]["positions"];

			axios
				.post(url, {
					username: process.env.CUST_USERNAME,
					documentType: process.env.CUST_DOCUMENTTYPE,
					password: process.env.CUST_PASSWORD,
					passwordPosition: positions,
					deviceInformation: {
						deviceUUID: "efc1a8fc-70d5-4935-9ff7-7d5bf7a1fb37",
						webDeviceInfo: {
							version:
								"Mozilla/5.0 (Windows NT 6.0; WOW64; rv:7.3) Gecko/20100101 Firefox/7.3.2",
						},
					},
				},
			{headers:{"captcha":"someCaptcha"}})
				.then((response2) => {
					//   console.log(response2["data"]);
					res.json(response2["data"]);
				})
				.catch((err2) => {
					console.log(err2);
					res.json(err2);
				});
		})
		.catch((err) => {
			console.log(err);
			data = err;
		});
});

// Running server
app.listen(3000, function () {});
